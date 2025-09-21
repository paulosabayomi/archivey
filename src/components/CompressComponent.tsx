import React from "react";
import { useMainStore } from "../shared/zustand-state";
import { TArchiveExtract, TCompressDirItem } from "src/shared/types";

export default React.memo((props: any) => {
    const set_state = useMainStore(state => state.set_state)
    const compress_dir_content = useMainStore(state => state.compress_dir_content)
    const compress_dir_content_ref = React.useRef(compress_dir_content)
    const [default_data, set_default_data] = React.useState<TCompressDirItem[]>(compress_dir_content?.items.slice(0,50))
    const default_data_memo = React.useMemo(() => default_data, [default_data])
    const item_container_ref = React.useRef<HTMLFormElement|null>(null)
    const current_data_ref = React.useRef<number>(50)
    const [compressing, set_compressing] = React.useState<boolean>(false)

    const handle_compress = React.useCallback(async (all = true) => {
        let inputs = compress_dir_content.items
        if (!all) {
            inputs = [];
            const unchecked_inputs: string[] = [];
            (item_container_ref.current['compress-archv'] as RadioNodeList).forEach((node: HTMLInputElement) => {
                if (!node.checked) {
                    unchecked_inputs.push(JSON.parse(node.value).full_path)
                }
            });
            inputs = compress_dir_content.items.filter(item => !unchecked_inputs.includes(item.full_path))
            console.log("nodenodenode", inputs)
        }
        set_compressing(true)
        const compress = await window.electron.handle_compress({
            items: inputs,
            root_dir: compress_dir_content.root_dir,
            file_type: compress_dir_content.file_type,
            base_item_is_dir: compress_dir_content.base_item_is_dir
        })
        set_compressing(false)
    }, [compress_dir_content, item_container_ref.current])

    const handle_cancel = React.useCallback(() => {
        set_state('compress_dir_content', undefined)
    }, [])
    
    React.useLayoutEffect(() => {
        if (item_container_ref.current) {
            item_container_ref.current.addEventListener('scroll', (ev: MouseEvent) => {
                const targetEl = ev.currentTarget as HTMLDivElement
                if ((targetEl.clientHeight + targetEl.scrollTop) >= targetEl.scrollHeight) {
                    current_data_ref.current += 50
                    set_default_data(compress_dir_content_ref.current.items.slice(0, current_data_ref.current))
                }
            })
            
        }
    }, [])
    
    return (
        <div className="w-full h-full">
            <ul className="list bg-base-100 rounded-box shadow-md h-full overflow-hidden">
  
                <li className="p-4 pb-2 text-xs opacity-60 tracking-wide">{compress_dir_content.root_dir}</li>
                
                {
                    compress_dir_content.base_item_is_dir ?
                    <form ref={item_container_ref} className="overflow-auto h-[100%]">
                        {
                            default_data_memo.filter(data => !data.is_dir).map(item => 
                                <li className="list-row">
                                    {
                                        compress_dir_content.base_item_is_dir &&
                                        <input disabled={compressing} type="checkbox" name="compress-archv" defaultChecked value={JSON.stringify(item)} className="checkbox" />
                                    }
                                    <div>
                                        <div>{item.full_path}</div>
                                    </div>
                                </li>
                            )
                        }
                    </form>:
                    <div className="flex items-center justify-center h-[100%]">
                        <li className="list-row">
                            <div>
                                <div>{compress_dir_content.root_dir}</div>
                            </div>
                        </li>
                    </div>

                }
                {
                    compressing &&
                    <div className="flex justify-center items-center space-x-2">
                        <span className="loading loading-infinity loading-sm"></span>
                        <span>Compressing to {compress_dir_content.file_type}...</span>
                    </div>
                }
                <div className="py-2 flex items-center justify-between px-2">
                    <button disabled={compressing} onClick={() => handle_compress()} className="btn btn-neutral">Compress All</button>
                    <button disabled={!compress_dir_content.base_item_is_dir || compressing} onClick={() => handle_compress(false)} className="btn btn-primary">Compress Selected</button>
                    <button disabled={compressing} onClick={handle_cancel} className="btn btn-error">Cancel</button>
                </div>
                
                
            </ul>

        </div>
    )
})