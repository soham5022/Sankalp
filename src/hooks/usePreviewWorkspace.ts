import { useContext } from 'react'
import {
  PreviewWorkspaceContext,
  type PreviewWorkspaceContextValue,
} from '../context/previewWorkspaceTypes.ts'

export function usePreviewWorkspace(): PreviewWorkspaceContextValue {
  const ctx = useContext(PreviewWorkspaceContext)
  if (!ctx) {
    throw new Error(
      'usePreviewWorkspace must be used inside PreviewWorkspaceProvider',
    )
  }
  return ctx
}
