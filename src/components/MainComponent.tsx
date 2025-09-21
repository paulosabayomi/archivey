import React from "react";
import ExtractComponent from "./ExtractComponent";
import { useMainStore } from "../shared/zustand-state";
import CompressComponent from "./CompressComponent";

export default React.memo((props: any) => {
    const set_state = useMainStore(state => state.set_state)
    const [loading_extract, set_loading_extract] = React.useState<boolean>(false)
    const [loading_compress, set_loading_compress] = React.useState<boolean>(false)
    const extract_dir_content = useMainStore(state => state.extract_dir_content)
    const compress_dir_content = useMainStore(state => state.compress_dir_content)

    const handle_open_achv_file = React.useCallback(async () => {
        set_loading_extract(true)
        const achv = await window.electron.open_select_archive_dialog()
        set_loading_extract(false)
        if (achv) {
            set_state('extract_dir_content', achv)            
        }
    }, [])

    const handle_open_compress_dlg = React.useCallback(async (file_type: 'tar' | 'gzip' | 'tgz' | 'zip') => {
        set_loading_compress(true)
        const dir_to_compress = await window.electron.open_compress_file_dialog()
        set_loading_compress(false)
        console.log("dir_to_compress", dir_to_compress)
        if (dir_to_compress) {
            set_state('compress_dir_content', {
                file_type,
                ...dir_to_compress
            })            
        }
    }, [])

    React.useLayoutEffect(() => {
        window.addEventListener("archive-data", (ev: CustomEvent) => {
            set_state('extract_dir_content', ev.detail)
        })
    }, [])

    return (
        <div className="tabs tabs-lift w-full h-[100vh]">
            <input type="radio" defaultChecked name="my_tabs_3" className="tab" aria-label="Extract" />
            <div className="tab-content h-full bg-base-100 border-base-300">
                {
                    !extract_dir_content ?
                    <div className="w-full h-full flex items-center justify-center">
                        <button onClick={handle_open_achv_file} className="btn btn-neutral">
                            {
                                loading_extract ?
                                <div className="space-x-2 items-center">
                                    <span className="loading loading-spinner text-info"></span>
                                    <span>Opening archive file...</span>
                                </div>:
                                <div className="space-x-2 items-center">
                                    <span>Open folder</span>
                                </div>
                            }
                        </button>
                    </div>:
                    <ExtractComponent />
                }
            </div>

            <input type="radio" name="my_tabs_3" className="tab" aria-label="Compress" />
            <div className="tab-content h-full bg-base-100 border-base-300">
                
                {
                    !compress_dir_content ?
                    <div className="w-full h-full flex items-center justify-center">
                        <details className="dropdown">
                            <summary className="btn btn-neutral">
                                {
                                    loading_compress ?
                                    <div className="space-x-2 items-center">
                                        <span className="loading loading-spinner text-info"></span>
                                        <span>Loading directory to compress...</span>
                                    </div>:
                                    <div className="space-x-2 items-center">
                                        <span>Compress Dir/File</span>
                                    </div>
                                }
                            </summary>
                            <ul className="menu dropdown-content bg-base-100 rounded-box z-1 w-52 p-2 shadow-sm">
                                <li onClick={() => handle_open_compress_dlg('tar')}><a>Tarfile</a></li>
                                <li onClick={() => handle_open_compress_dlg('gzip')}><a>Gzip file</a></li>
                                <li onClick={() => handle_open_compress_dlg('tgz')}><a>Tgz file</a></li>
                                <li onClick={() => handle_open_compress_dlg('zip')}><a>Zip file</a></li>
                            </ul>
                        </details>
                    </div>:
                    <CompressComponent />
                }

            </div>
        </div>
    )
})