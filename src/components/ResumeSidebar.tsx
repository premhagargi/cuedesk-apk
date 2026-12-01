import React, { useState, useEffect } from 'react'
import { X, User, Briefcase, Code, Sparkles, Check, RotateCcw } from 'lucide-react'
import {
  DEFAULT_CANDIDATE_PROFILE,
  DEFAULT_CANDIDATE_CONTEXT,
  formatCandidateContext
} from '../config/candidateProfile'

interface ResumeSidebarProps {
  isOpen: boolean
  onClose: () => void
  onSaveContext: (context: string) => void
}

export const ResumeSidebar: React.FC<ResumeSidebarProps> = ({
  isOpen,
  onClose,
  onSaveContext
}) => {
  const [role, setRole] = useState(DEFAULT_CANDIDATE_PROFILE.role)
  const [techStack, setTechStack] = useState(DEFAULT_CANDIDATE_PROFILE.techStack)
  const [projects, setProjects] = useState(DEFAULT_CANDIDATE_PROFILE.projects)
  const [isCustom, setIsCustom] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)

  // Load user override from localStorage only if explicitly customized; otherwise use candidateProfile.js
  useEffect(() => {
    try {
      const hasCustom = localStorage.getItem('cuedesk_resume_custom') === 'true'
      const saved = localStorage.getItem('cuedesk_resume_data')
      if (hasCustom && saved) {
        const parsed = JSON.parse(saved)
        if (parsed.role?.trim() || parsed.techStack?.trim() || parsed.projects?.trim()) {
          setRole(parsed.role || '')
          setTechStack(parsed.techStack || '')
          setProjects(parsed.projects || '')
          setIsCustom(true)
          onSaveContext(formatCandidateContext(parsed))
          return
        }
      }
      onSaveContext(DEFAULT_CANDIDATE_CONTEXT)
    } catch (e) {
      console.warn('Failed to load resume context from localStorage:', e)
      onSaveContext(DEFAULT_CANDIDATE_CONTEXT)
    }
  }, [])

  const persistProfile = (nextRole: string, nextStack: string, nextProjects: string, customFlag: boolean) => {
    const compiled = formatCandidateContext({
      role: nextRole,
      techStack: nextStack,
      projects: nextProjects
    })
    try {
      if (customFlag) {
        localStorage.setItem('cuedesk_resume_custom', 'true')
        localStorage.setItem(
          'cuedesk_resume_data',
          JSON.stringify({ role: nextRole, techStack: nextStack, projects: nextProjects })
        )
        localStorage.setItem('cuedesk_resume_context', compiled)
      } else {
        localStorage.removeItem('cuedesk_resume_custom')
        localStorage.removeItem('cuedesk_resume_data')
        localStorage.removeItem('cuedesk_resume_context')
      }
    } catch {}
    onSaveContext(compiled)
  }

  const handleFieldChange = (field: 'role' | 'techStack' | 'projects', value: string) => {
    const nextRole = field === 'role' ? value : role
    const nextStack = field === 'techStack' ? value : techStack
    const nextProjects = field === 'projects' ? value : projects
    if (field === 'role') setRole(value)
    if (field === 'techStack') setTechStack(value)
    if (field === 'projects') setProjects(value)
    setIsCustom(true)
    persistProfile(nextRole, nextStack, nextProjects, true)
  }

  const handleResetDefault = () => {
    setRole(DEFAULT_CANDIDATE_PROFILE.role)
    setTechStack(DEFAULT_CANDIDATE_PROFILE.techStack)
    setProjects(DEFAULT_CANDIDATE_PROFILE.projects)
    setIsCustom(false)
    persistProfile(
      DEFAULT_CANDIDATE_PROFILE.role,
      DEFAULT_CANDIDATE_PROFILE.techStack,
      DEFAULT_CANDIDATE_PROFILE.projects,
      false
    )
    setSavedNotice(true)
    setTimeout(() => setSavedNotice(false), 2000)
  }

  const handleSave = () => {
    persistProfile(role, techStack, projects, isCustom)
    setSavedNotice(true)
    setTimeout(() => setSavedNotice(false), 2000)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Slide-over Drawer */}
      <aside className="relative w-full max-w-md bg-white border-l border-slate-200 h-full flex flex-col shadow-2xl z-10 text-slate-900">
        {/* Header */}
        <div className="h-12 sm:h-14 px-4 border-b border-slate-200 flex items-center justify-between pt-1 sm:pt-0">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-indigo-600" />
            <h2 className="font-semibold text-sm sm:text-base tracking-tight text-slate-900">
              Candidate Resume Grounding
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            title="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Info Banner */}
        <div className="p-3 mx-4 mt-4 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 leading-relaxed flex items-start gap-2">
          <Sparkles className="w-4 h-4 shrink-0 text-indigo-600 mt-0.5" />
          <span>
            Grounds behavioral questions (<em>"Have you worked on this?"</em>, <em>"Tell me about a challenging project"</em>) in your real background instead of fictional stories.
          </span>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 text-xs font-sans">
          {/* Target Role & Seniority */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-slate-400" />
              Target Role & Experience
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => handleFieldChange('role', e.target.value)}
              placeholder="e.g. Senior Frontend / Full-Stack Engineer (4 years exp)"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-indigo-600 transition-colors"
            />
          </div>

          {/* Primary Tech Stack */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Code className="w-3.5 h-3.5 text-slate-400" />
              Primary Tech Stack & Tools
            </label>
            <input
              type="text"
              value={techStack}
              onChange={(e) => handleFieldChange('techStack', e.target.value)}
              placeholder="e.g. React, TypeScript, Next.js, Node.js, Angular, Python, AWS, Docker"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-indigo-600 transition-colors"
            />
          </div>

          {/* Key Projects & Experience Details */}
          <div className="flex-1">
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Projects, Challenges & Architecture (Paste Resume Highlights)
            </label>
            <textarea
              rows={9}
              value={projects}
              onChange={(e) => handleFieldChange('projects', e.target.value)}
              placeholder={`e.g.
• Built a semantic search platform using RAG with OpenAI embeddings, Pinecone, and LangChain. Handled 500k documents with <200ms latency.
• Architected high-throughput payment webhook processor in Node.js & Redis Streams with idempotency keys.
• Solved frontend memory leak in Angular by converting to OnPush change detection and unsubscribing RxJS subscriptions.`}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-xs text-slate-900 placeholder-slate-400 leading-relaxed font-mono focus:bg-white focus:outline-none focus:border-indigo-600 transition-colors resize-none"
            />
          </div>
        </div>

        {/* Footer with Reset / Save / Done buttons */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            {savedNotice ? (
              <span className="text-emerald-600 flex items-center gap-1 font-semibold">
                <Check className="w-3.5 h-3.5" /> Saved
              </span>
            ) : isCustom ? (
              <button
                type="button"
                onClick={handleResetDefault}
                className="flex items-center gap-1 text-slate-500 hover:text-indigo-600 font-medium transition-colors"
                title="Reset back to src/config/candidateProfile.js"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset default</span>
              </button>
            ) : (
              <span>Using default profile</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-colors shadow-xs"
            >
              Save Grounding
            </button>
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-medium transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </aside>
    </div>
  )
}
