import PromptInput from '../components/PromptInput';
import { useAppContext } from '../context/AppContext';
import { homeTags } from '../assets/assets'
import moment from 'moment';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightIcon, ClockIcon, Trash2Icon } from 'lucide-react';

const HomePage = () => {
  const navigate = useNavigate();

  const { user, projects, loadingProjects, loadProjects, generatingProject, handleGenerate,
    handleDelete, logout } = useAppContext();

  useEffect(() => {
    loadProjects();
  }, [loadProjects])

  return (
    <div className="h-screen overflow-y-scroll text-white font-sans 
    bg-[url('/bg-img.png')] bg-cover bg-center bg-no-repeat ">
      {/* Navbar */}
      <nav className="sticky top-0 z-10 flex items-center justify-between
        px-6 py-4">
        <div className="flex items-center gap-2">
          <img src="/logo.svg" alt="logo" className="size-6" />
          <span className="text-xl font-semibold tracking-tight">BuilderAI</span>
        </div>

        <div className="flex items-center gap-4 text-sm font-medium 
        text-zinc-300">
          <span>{user?.name}</span>
          <button onClick={logout} className="py-1.5 px-3 border border-white/20 text-white hover:bg-white/10
          text-sm rounded-md cursor-pointer bg-transparent">
            Sign out
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-20 mt-8
      xl:mt-28">

        <div className="flex flex-col items-center max-w-2xl w-full">
          {/* Promo badge */}
          <div className="flex items-center gap-2 p-1.5 pr-3 bg-white/10
          backdrop-blur-md rounded-full border border-white/20 text-[13px]
          text-white/90">
            <span className="px-3 py-1 text-[11px] bg-red-700 rounded-full
            font-medium tracking-wider">PROMO</span>
            <span>Create your first project for free</span>
          </div>

          {/* Title */}
          <h1 className="text-center text-4xl md:text-6xl font-medium 
          mt-4 max-w-2xl text-white">
            Let's build your app together
          </h1>
          <p className="text-center text-sm md:text-base max-w-xl mt-4 text-white/65
          leading-relaxed">
            Describe your Idea and watch AI design, structure and launch your website
            instantly. No coding required.
          </p>

          {/* Prompt input with glassmorphic variant */}
          <div className="w-full mt-6">
            <PromptInput
              onSubmit={handleGenerate}
              loading={generatingProject}
              placeholder='Create a portofolio website'
              variant='glass'
              autoFocus
            />
          </div>

          {/* Scrolling Marquee tags */}
          <div className="masked-marquee w-full mt-4 max-w-2xl overflow-hidden py-1">
            <div className="animate-marquee gap-3">
              {
                homeTags.map((tag, i) => (
                  <button key={i}
                    onClick={() => handleGenerate(tag)}
                    disabled={generatingProject}
                    className="px-4 py-1.5 border rounded text-sm text-white
                  bg-white/10 border-white/25 hover:bg-white/20 transition
                   cursor-pointer shrink-0 font-medium"> {tag} </button>
                ))
              }
            </div>
          </div>

          {/* All Projects */}
          {
            !loadingProjects && projects.length > 0 && (
              <div className="mt-12 w-full">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
                  <p className="text-xs font-medium uppercase text-zinc-100 tracking-widest">All Projects</p>
                  <span className="text-sm text-zinc-100 font-normal ">
                    {projects.length} {projects.length === 1 ? 'project' : 'projects'}
                  </span>
                </div>

                <div className="space-y-2 max-h-[80vh] overflow-y-auto pr-1 ">
                  {
                    projects.map((p) => (
                      <div key={p._id} className="bg-white/5 border border-white/10 rounded-lg px-4 
                      py-3 flex items-center justify-between group hover:border-white/20 
                      hover:bg-white/10 cursor-pointer backdrop-blur-md transition-all"
                        onClick={() => navigate(`/builder/${p._id}`)}>
                        <div className="flex-1 min-w-0">
                          <p className='text-sm font-medium text-white truncate'>{p.name}</p>
                          <div className="flex items-center gap-3 mt-0.5">
                            <span className="text-xs text-zinc-300 flex items-center gap-1" >
                              <ClockIcon size={10} />
                              {moment(p.updatedAt || p.createdAt).fromNow()}
                            </span>
                            <span className="text-xs font-medium text-white/60">
                              v{p.version}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(p._id)
                            }}
                            className='p-1.5 rounded-md text-zinc-200 hover:text-red-400 
                          hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity  '
                          >
                            <Trash2Icon size={14} />
                          </button>
                          <ArrowRightIcon size={14} className='text-zinc-200 group-hover:text-=white' />
                        </div>

                      </div>
                    ))
                  }
                </div>


              </div>
            )
          }

        </div>


      </div>
    </div>
  )
}

export default HomePage