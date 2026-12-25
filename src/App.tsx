import { useState } from 'react'
import WorkbenchView from './WorkbenchView'
import MergeView from './MergeView'
import SplitView from './SplitView'
import EditView from './EditView'
import OCRView from './OCRView'
import ConvertView from './ConvertView'
import './App.css'

type Tab = 'workbench' | 'merge' | 'split' | 'edit' | 'ocr' | 'convert'

function App() {
  const [tab, setTab] = useState<Tab>('workbench')

  return (
    <main className="app">
      <header className="app-header">
        <h1>PDF ツール</h1>
      </header>

      <div className="tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'workbench'}
          className={`tab${tab === 'workbench' ? ' active' : ''}`}
          onClick={() => setTab('workbench')}
        >
          PDF編集
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'merge'}
          className={`tab${tab === 'merge' ? ' active' : ''}`}
          onClick={() => setTab('merge')}
        >
          結合
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'split'}
          className={`tab${tab === 'split' ? ' active' : ''}`}
          onClick={() => setTab('split')}
        >
          分割・抽出
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'edit'}
          className={`tab${tab === 'edit' ? ' active' : ''}`}
          onClick={() => setTab('edit')}
        >
          ページ編集
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'ocr'}
          className={`tab${tab === 'ocr' ? ' active' : ''}`}
          onClick={() => setTab('ocr')}
        >
          OCR（文字認識）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'convert'}
          className={`tab${tab === 'convert' ? ' active' : ''}`}
          onClick={() => setTab('convert')}
        >
          画像⇔PDF変換
        </button>
      </div>

      {/* 編集中の内容を失わないよう、他のタブを開いている間も破棄せず隠すだけにする */}
      <div hidden={tab !== 'workbench'}>
        <WorkbenchView isActive={tab === 'workbench'} />
      </div>
      {tab === 'merge' && <MergeView />}
      {tab === 'split' && <SplitView />}
      {tab === 'edit' && <EditView />}
      {tab === 'ocr' && <OCRView />}
      {tab === 'convert' && <ConvertView />}
    </main>
  )
}

export default App
