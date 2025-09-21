import React from "react";
import { useMainStore } from "../shared/zustand-state";
import { TArchiveExtract } from "src/shared/types";

export default React.memo((props: any) => {
    const set_state = useMainStore(state => state.set_state)
    const extract_dir_content = useMainStore(state => state.extract_dir_content)
    const extract_dir_content_ref = React.useRef(extract_dir_content)
    const [default_data, set_default_data] = React.useState<string[]>(extract_dir_content?.content.slice(0,50))
    const default_data_memo = React.useMemo(() => default_data, [default_data])
    const item_container_ref = React.useRef<HTMLFormElement|null>(null)
    const current_data_ref = React.useRef<number>(50)
    const [extracting, set_extracting] = React.useState(false)

    const handle_extract = React.useCallback(async (all = true) => {
        let inputs = extract_dir_content.content
        if (!all) {
            inputs = [];
            (item_container_ref.current['extract-archv'] as RadioNodeList).forEach((node: HTMLInputElement) => {
                if (node.checked) {
                    inputs.push(node.value)
                }
            });
            console.log("nodenodenode", inputs)
        }
        set_extracting(true)
        const extract = await window.electron.handle_extract(extract_dir_content.file_path, inputs)
        set_extracting(false)
    }, [extract_dir_content, item_container_ref.current])

    const handle_cancel = React.useCallback(() => {
        set_state('extract_dir_content', undefined)
    }, [])
    
    React.useLayoutEffect(() => {
        if (item_container_ref.current) {
            item_container_ref.current.addEventListener('scroll', (ev: MouseEvent) => {
                const targetEl = ev.currentTarget as HTMLDivElement
                if ((targetEl.clientHeight + targetEl.scrollTop) >= targetEl.scrollHeight) {
                    current_data_ref.current += 50
                    set_default_data(extract_dir_content_ref.current.content.slice(0, current_data_ref.current))
                }
            })
            
        }
    }, [])
    
    return (
        <div className="w-full h-full">
            <ul className="list bg-base-100 rounded-box shadow-md h-full overflow-hidden">
  
                <li className="p-4 pb-2 text-xs opacity-60 tracking-wide">{extract_dir_content.file_path}</li>
                
                <form ref={item_container_ref} className="overflow-auto h-[100%]">
                    {
                        default_data_memo.map(dir => 
                            <li className="list-row">
                                <input type="checkbox" name="extract-archv" defaultChecked value={dir} className="checkbox" />
                                <div>
                                    <div>{dir}</div>
                                </div>
                            </li>
                        )
                    }
                </form>
                {
                    extracting &&
                    <div className="flex justify-center items-center space-x-2">
                        <span className="loading loading-infinity loading-sm"></span>
                        <span>Extracting...</span>
                    </div>
                }
                <div className="py-2 flex items-center justify-between px-2">
                    <button disabled={extracting} onClick={() => handle_extract()} className="btn btn-neutral">Extract All</button>
                    <button disabled={extracting} onClick={() => handle_extract(false)} className="btn btn-primary">Extract Selected</button>
                    <button disabled={extracting} onClick={handle_cancel} className="btn btn-error">Cancel</button>
                </div>
                
                
            </ul>

        </div>
    )
})