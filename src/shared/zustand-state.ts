import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import { IMainState } from './types';


export const useMainStore = create<IMainState>()(
    (set) => ({
        extract_dir_content: undefined,
        compress_dir_content: undefined,
        set_state: (state, data) => {
            switch (state) {
                case 'extract_dir_content':
                    set((state) => ({ ...state, extract_dir_content: data }))
                    break;
                case 'compress_dir_content':
                    set((state) => ({ ...state, compress_dir_content: data }))
                    break;
            
                default:
                    break;
            }
        }
    })
)