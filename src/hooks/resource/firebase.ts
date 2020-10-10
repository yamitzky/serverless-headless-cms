import { useCallback } from 'react'
import {
  useCollectionData,
  useDocumentData
} from 'react-firebase-hooks/firestore'
import { config } from '~/config'
import { firebase } from '~/firebase'
import { useAuthContext } from '~/hooks/auth'
import { Resource, ResourceHooks } from '~/hooks/resource'
import { Order, useResourceSelectors } from '~/hooks/resource-selector'

export const useResource: ResourceHooks['useResource'] = (
  id: string,
  rid: string,
  iid: string
) => {
  const { getResource } = useResourceSelectors()
  const [resource, loading, error] = useDocumentData<Resource>(
    id && rid && iid ? getResource(id, rid, iid) : null,
    {
      idField: 'id'
    }
  )
  return {
    resource: resource
      ? {
          ...resource,
          [config.createdField]: resource[config.createdField]?.toDate(),
          [config.updatedField]: resource[config.updatedField]?.toDate()
        }
      : undefined,
    loading,
    error
  }
}

export const useResourceActions: ResourceHooks['useResourceActions'] = () => {
  const { user } = useAuthContext()
  const {
    getResource,
    getResources,
    getSortedResources
  } = useResourceSelectors()
  const fetch = useCallback(
    async (id: string, rid: string, iid: string) => {
      const doc = await getResource(id, rid, iid).get()
      return { ...doc.data(), id: doc.id } as Resource
    },
    [getResource]
  )
  const fetchAll = useCallback(
    async (id: string, rid: string) => {
      let ref: firebase.firestore.QuerySnapshot<firebase.firestore.DocumentData>
      if (config.createdField) {
        ref = await getSortedResources(id, rid, [
          config.createdField,
          'desc'
        ]).get()
      } else {
        ref = await getResources(id, rid).get()
      }
      return ref.docs.map((doc) => ({ ...doc.data(), id: doc.id } as Resource))
    },
    [getSortedResources, getResources]
  )
  const add = useCallback(
    async (id: string, rid: string, _res: Resource) => {
      // these fields should be configurable?
      const res = { ..._res }
      const ts = firebase.firestore.FieldValue.serverTimestamp()
      if (config.createdField) {
        res[config.createdField] = ts
      }
      if (config.createdByField) {
        res[config.createdByField] = user?.uid
      }
      if (config.updatedField) {
        res[config.updatedField] = ts
      }
      if (config.updatedByField) {
        res[config.updatedByField] = user?.uid
      }
      await getResources(id, rid).doc().set(res)
    },
    [getResources, user]
  )
  const update = useCallback(
    async (id: string, rid: string, iid: string, _res: Resource) => {
      const res = { ..._res }
      const ts = firebase.firestore.FieldValue.serverTimestamp()
      if (config.updatedField) {
        res[config.updatedField] = ts
      }
      if (config.updatedByField) {
        res[config.updatedByField] = user?.uid
      }
      await getResource(id, rid, iid).update(res)
    },
    [getResource, user]
  )
  const remove = useCallback(
    async (id: string, rid: string, iid: string) => {
      await getResource(id, rid, iid).delete()
    },
    [getResource]
  )

  return {
    fetch,
    fetchAll,
    add,
    update,
    remove
  }
}

export const useResources: ResourceHooks['useResources'] = (
  id: string,
  rid: string,
  sort?: [string, Order]
) => {
  const { getResources, getSortedResources } = useResourceSelectors()
  const [resources, loading, error] = useCollectionData<Resource>(
    id && rid
      ? sort
        ? getSortedResources(id, rid, sort)
        : getResources(id, rid)
      : null,
    {
      idField: 'id'
    }
  )
  return {
    resources:
      resources?.map((r) => ({
        ...r,
        [config.createdField]: r[config.createdField]?.toDate(),
        [config.updatedField]: r[config.updatedField]?.toDate()
      })) || [],
    loading,
    error
  }
}
