import { useState, useEffect } from 'react'
import { useAppContext } from '../context/AppContext'
import { useNavigate, useParams } from 'react-router-dom'
import Loading from '../components/Loading'

const BuilderPage = () => {

  const { id } = useParams();
  const navigate = useNavigate();
  const [leftTab, setLeftTab] = useState("chat");
  const [publishing, setPublishing] = useState(false);
  const [publishUrl, setPublishUrl] = useState(null);

  const { activeProject, loadingActiveProject, activeFile, setActiveFile,
    showCode, setShowCode, loadProject, logout } = useAppContext();


  useEffect(() => {
    if (!id) return;
    loadProject(id);
  }, [id, loadProject])

  useEffect(() => {
    if (!activeProject || !id) return;
    if (activeProject.status === "pending" || activeProject.status === "generating") {
      const interval = setInterval(() => {
        loadProject(id, true);
      }, 1500)
      return () => clearInterval(interval);
    }
  }, [id, loadProject, activeProject])

  if (loadingActiveProject || !activeProject) {
    return <Loading />
  }


  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden text-zinc-900 relative">
      {/* Top Bar Header */}

      {/* Main Layout */}

    </div>
  )
}

export default BuilderPage