import { useState, type ReactNode } from 'react'

type DemoMediaTab = 'video' | 'animation'

type DemoMediaTabsProps = {
  title: string
  defaultTab: DemoMediaTab
  animation: ReactNode
  videoUrl?: string
  videoTitle?: string
}

const DEFAULT_VIDEO_URL = 'https://www.youtube.com/embed/oznr-1-poSU'

const TAB_LABELS: Record<DemoMediaTab, string> = {
  video: 'Video',
  animation: 'Animation',
}

export function DemoMediaTabs({
  title,
  defaultTab,
  animation,
  videoUrl = DEFAULT_VIDEO_URL,
  videoTitle = 'Placeholder exercise video',
}: DemoMediaTabsProps) {
  const [activeTab, setActiveTab] = useState<DemoMediaTab>(defaultTab)
  const tabs: DemoMediaTab[] = defaultTab === 'animation' ? ['animation', 'video'] : ['video', 'animation']

  return (
    <div className="demo-media-column">
      <div className="demo-media-tabs" role="tablist" aria-label={`${title} media tabs`}>
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            className={`demo-media-tab${activeTab === tab ? ' active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {TAB_LABELS[tab]}
          </button>
        ))}
      </div>

      <div className="demo-media-panel">
        {activeTab === 'video' ? (
          <div className="demo-video-wrap">
            <iframe
              className="demo-video-frame"
              src={videoUrl}
              title={videoTitle}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        ) : (
          animation
        )}
      </div>
    </div>
  )
}
