/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Folder, 
  File, 
  FileText, 
  Image as ImageIcon, 
  FileCode, 
  Play, 
  RefreshCw, 
  ChevronRight, 
  Terminal, 
  Info,
  Download,
  Copy,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

// --- Constants & Types ---

const PYTHON_CODE = `import os
import shutil

def organize_files(directory_path):
    """
    Scans the given directory and organizes files into folders 
    based on their extensions.
    """
    # 1. Check if the directory exists
    if not os.path.exists(directory_path):
        print(f"Error: The directory '{directory_path}' does not exist.")
        return

    # 2. List all items in the directory
    for filename in os.listdir(directory_path):
        # Construct the full path of the item
        file_path = os.path.join(directory_path, filename)

        # 3. Ignore directories and system files (like .DS_Store)
        if os.path.isdir(file_path) or filename.startswith('.'):
            continue

        # 4. Identify the file extension
        # os.path.splitext splits 'image.jpg' into ('image', '.jpg')
        _, extension = os.path.splitext(filename)
        
        # Remove the dot and convert to lowercase (e.g., '.JPG' -> 'jpg')
        # If there's no extension, we'll put it in a 'misc' folder
        folder_name = extension[1:].lower() if extension else "misc"

        # 5. Create the destination folder if it doesn't exist
        target_folder = os.path.join(directory_path, folder_name)
        if not os.path.exists(target_folder):
            os.makedirs(target_folder)

        # 6. Move the file into its respective folder
        destination_path = os.path.join(target_folder, filename)
        
        try:
            shutil.move(file_path, destination_path)
            print(f"Moved: {filename} -> {folder_name}/")
        except Exception as e:
            print(f"Could not move {filename}: {e}")

if __name__ == "__main__":
    # Ask the user for the directory path
    path = input("Enter the path of the directory to organize: ")
    organize_files(path)
`;

type FileItem = {
  id: string;
  name: string;
  ext: string;
  type: 'image' | 'text' | 'code' | 'other';
  folder?: string;
};

const INITIAL_FILES: FileItem[] = [
  { id: '1', name: 'vacation.jpg', ext: 'jpg', type: 'image' },
  { id: '2', name: 'notes.txt', ext: 'txt', type: 'text' },
  { id: '3', name: 'script.py', ext: 'py', type: 'code' },
  { id: '4', name: 'report.pdf', ext: 'pdf', type: 'other' },
  { id: '5', name: 'profile.png', ext: 'png', type: 'image' },
  { id: '6', name: 'todo.txt', ext: 'txt', type: 'text' },
  { id: '7', name: 'main.js', ext: 'js', type: 'code' },
  { id: '8', name: 'data.csv', ext: 'csv', type: 'other' },
];

// --- Components ---

const FileIcon = ({ type, className, size = 20 }: { type: FileItem['type'], className?: string, size?: number }) => {
  switch (type) {
    case 'image': return <ImageIcon className={className} size={size} />;
    case 'text': return <FileText className={className} size={size} />;
    case 'code': return <FileCode className={className} size={size} />;
    default: return <File className={className} size={size} />;
  }
};

export default function App() {
  const [files, setFiles] = useState<FileItem[]>(INITIAL_FILES);
  const [isOrganizing, setIsOrganizing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const handleCopy = () => {
    navigator.clipboard.writeText(PYTHON_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const organizeFiles = async () => {
    setIsOrganizing(true);
    setLogs(["Starting organization..."]);
    
    const newFiles = [...files];
    
    for (let i = 0; i < newFiles.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 600));
      const file = newFiles[i];
      const folder = file.ext.toLowerCase();
      
      newFiles[i] = { ...file, folder };
      setFiles([...newFiles]);
      setLogs(prev => [...prev, `Moved: ${file.name} -> ${folder}/`]);
    }
    
    await new Promise(resolve => setTimeout(resolve, 500));
    setLogs(prev => [...prev, "Organization complete!"]);
    setIsOrganizing(false);
  };

  const resetSimulation = () => {
    setFiles(INITIAL_FILES);
    setLogs([]);
    setIsOrganizing(false);
  };

  const folders = Array.from(new Set(files.map(f => f.folder).filter(Boolean))) as string[];

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#1A1A1A] font-sans selection:bg-[#5A5A40] selection:text-white">
      {/* Header */}
      <header className="border-b border-black/10 px-6 py-12 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-8"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[#5A5A40] font-medium tracking-wider uppercase text-xs">
                <Terminal size={16} />
                <span>Python Utility</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-serif font-light tracking-tight leading-none">
                File Organizer <br />
                <span className="italic font-normal">for Beginners</span>
              </h1>
            </div>
            <div className="max-w-md text-lg text-black/60 font-light leading-relaxed">
              A clean, readable Python script to keep your directories tidy. 
              Learn how to automate the boring stuff with just a few lines of code.
            </div>
          </motion.div>
        </div>
      </header>

      <main className="px-6 py-12 md:px-12 lg:px-24 max-w-7xl mx-auto space-y-24">
        
        {/* Split View: Code & Simulation */}
        <section className="grid lg:grid-cols-2 gap-12 items-start">
          
          {/* Left: Code Viewer */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-serif italic flex items-center gap-3">
                <FileCode className="text-[#5A5A40]" />
                The Python Script
              </h2>
              <button 
                onClick={handleCopy}
                className="flex items-center gap-2 px-4 py-2 rounded-full border border-black/10 hover:bg-black hover:text-white transition-all text-sm font-medium"
              >
                {copied ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                {copied ? "Copied!" : "Copy Code"}
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden shadow-2xl shadow-black/5 border border-black/5">
              <SyntaxHighlighter 
                language="python" 
                style={vscDarkPlus}
                customStyle={{
                  margin: 0,
                  padding: '1.5rem',
                  fontSize: '0.9rem',
                  lineHeight: '1.6',
                  borderRadius: '1rem',
                }}
              >
                {PYTHON_CODE}
              </SyntaxHighlighter>
            </div>
          </div>

          {/* Right: Simulation */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-serif italic flex items-center gap-3">
                <RefreshCw className={`text-[#5A5A40] ${isOrganizing ? 'animate-spin' : ''}`} />
                Interactive Simulation
              </h2>
              <div className="flex gap-2">
                <button 
                  onClick={resetSimulation}
                  disabled={isOrganizing}
                  className="p-2 rounded-full border border-black/10 hover:bg-black/5 transition-all disabled:opacity-50"
                  title="Reset Simulation"
                >
                  <RefreshCw size={20} />
                </button>
                <button 
                  onClick={organizeFiles}
                  disabled={isOrganizing || files.some(f => f.folder)}
                  className="flex items-center gap-2 px-6 py-2 rounded-full bg-[#5A5A40] text-white hover:bg-[#4A4A30] transition-all font-medium disabled:opacity-50 shadow-lg shadow-[#5A5A40]/20"
                >
                  <Play size={18} fill="currentColor" />
                  Run Script
                </button>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-black/5 shadow-xl shadow-black/5 min-h-[500px] flex flex-col">
              <div className="flex-1">
                <div className="mb-8 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-medium text-black/40">
                    <Folder size={16} />
                    <span>/Downloads</span>
                  </div>
                  <div className="text-xs font-mono text-black/30 uppercase tracking-widest">
                    {files.filter(f => !f.folder).length} Unorganized Files
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <AnimatePresence mode="popLayout">
                    {/* Unorganized Files */}
                    {files.filter(f => !f.folder).map((file) => (
                      <motion.div
                        key={file.id}
                        layoutId={file.id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5, y: 20 }}
                        className="p-4 rounded-2xl bg-[#F5F5F0] border border-black/5 flex flex-col items-center gap-2 text-center group hover:border-[#5A5A40]/30 transition-colors"
                      >
                        <FileIcon type={file.type} className="text-[#5A5A40] group-hover:scale-110 transition-transform" />
                        <span className="text-xs font-medium truncate w-full">{file.name}</span>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Folders */}
                {folders.length > 0 && (
                  <div className="mt-12 pt-12 border-t border-black/5">
                    <div className="text-xs font-mono text-black/30 uppercase tracking-widest mb-6">
                      Generated Folders
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                      {folders.map(folder => (
                        <motion.div 
                          key={folder}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="space-y-3"
                        >
                          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#5A5A40]/10 text-[#5A5A40] w-fit">
                            <Folder size={16} fill="currentColor" />
                            <span className="text-sm font-bold uppercase tracking-wider">{folder}</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {files.filter(f => f.folder === folder).map(file => (
                              <motion.div 
                                key={file.id}
                                layoutId={file.id}
                                className="p-2 rounded-lg bg-white border border-black/5 shadow-sm"
                                title={file.name}
                              >
                                <FileIcon type={file.type} className="text-[#5A5A40]" size={14} />
                              </motion.div>
                            ))}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Terminal Logs */}
              <div className="mt-8 bg-[#1A1A19] rounded-2xl p-4 font-mono text-[10px] text-[#00FF00]/80 h-32 overflow-y-auto border border-white/5">
                {logs.length === 0 ? (
                  <div className="text-white/20 italic">Waiting for script execution...</div>
                ) : (
                  logs.map((log, i) => (
                    <div key={i} className="flex gap-2">
                      <span className="text-white/20">[{new Date().toLocaleTimeString([], { hour12: false })}]</span>
                      <span>{log}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Explanation Section */}
        <section className="grid md:grid-cols-3 gap-12">
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#5A5A40] text-white flex items-center justify-center shadow-lg shadow-[#5A5A40]/20">
              <Info size={24} />
            </div>
            <h3 className="text-xl font-serif font-medium">How it Works</h3>
            <p className="text-black/60 leading-relaxed font-light">
              The script uses Python's built-in <code className="bg-black/5 px-1 rounded">os</code> and <code className="bg-black/5 px-1 rounded">shutil</code> libraries. 
              It loops through every file in your chosen folder, checks its extension, and creates a new folder for that extension if it doesn't already exist.
            </p>
          </div>
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#5A5A40] text-white flex items-center justify-center shadow-lg shadow-[#5A5A40]/20">
              <Terminal size={24} />
            </div>
            <h3 className="text-xl font-serif font-medium">How to Run</h3>
            <div className="text-black/60 leading-relaxed font-light space-y-2">
              <p>1. Copy the code above into a file named <code className="bg-black/5 px-1 rounded">organizer.py</code>.</p>
              <p>2. Open your terminal or command prompt.</p>
              <p>3. Run the command: <code className="bg-black/5 px-1 rounded">python organizer.py</code>.</p>
              <p>4. Enter the path to your messy folder!</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#5A5A40] text-white flex items-center justify-center shadow-lg shadow-[#5A5A40]/20">
              <CheckCircle2 size={24} />
            </div>
            <h3 className="text-xl font-serif font-medium">Beginner Friendly</h3>
            <p className="text-black/60 leading-relaxed font-light">
              We avoid complex "one-liners" or advanced frameworks. The logic is explicit, 
              well-commented, and uses standard libraries that come pre-installed with Python. 
              Perfect for your first automation project.
            </p>
          </div>
        </section>

        {/* Footer */}
        <footer className="pt-12 border-t border-black/10 flex flex-col md:flex-row justify-between items-center gap-6 text-black/40 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#5A5A40]" />
            <span>Built for aspiring Python developers.</span>
          </div>
          <div className="flex gap-8">
            <a href="#" className="hover:text-black transition-colors">Documentation</a>
            <a href="#" className="hover:text-black transition-colors">GitHub</a>
            <a href="#" className="hover:text-black transition-colors">Tutorials</a>
          </div>
        </footer>
      </main>
    </div>
  );
}
