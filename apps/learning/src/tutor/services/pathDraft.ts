import {
  learningContentApi,
  type PathFields,
  type PathRecord,
  type StageInput,
  type JourneyRecord,
  type MediaRecord,
} from '../../shared/api/learningContent'

export interface PathDraftCheckpoint {
  id: string
  version: string
}

export interface PathDraftSnapshot {
  path: PathRecord
  journey: JourneyRecord
  media: MediaRecord[]
}

export async function restorePathDraft(
  id: string,
  signal?: AbortSignal,
): Promise<PathDraftSnapshot> {
  const path = await learningContentApi.getPath(id, signal)

  const [journey, media] = await Promise.all([
    learningContentApi.getJourney(id, signal),
    learningContentApi.listMedia('paths', id, signal),
  ])

  const confirmed = await learningContentApi.getPath(id, signal)

  if (
    path.version !== confirmed.version
    || journey.version !== confirmed.version
  ) {
    throw new Error(
      'This learning path changed while loading. Please reload it.',
    )
  }

  return {
    path: confirmed,
    journey,
    media,
  }
}

export async function savePathDraft(
  fields: PathFields,
  courseIds: string[],
  stages: StageInput[],
  checkpoint: PathDraftCheckpoint | null,
  onCheckpoint: (value: PathDraftCheckpoint) => void,
  onJourneySaved: (journey: JourneyRecord) => void,
) {
  const normalizedFields = {
    ...fields,
    price: fields.is_free ? 0 : fields.price,
  }

  const path = checkpoint
    ? await learningContentApi.updatePath(
        checkpoint.id,
        normalizedFields,
        checkpoint.version,
      )
    : await learningContentApi.createPath(normalizedFields)

  let current: PathDraftCheckpoint = {
    id: path.id,
    version: path.version,
  }

  onCheckpoint(current)

  const journey = await learningContentApi.saveJourney(
    current.id,
    courseIds,
    stages,
    current.version,
  )

  current = {
    id: current.id,
    version: journey.version,
  }

  onCheckpoint(current)
  onJourneySaved(journey)

  const confirmed = await learningContentApi.getPath(current.id)

  if (confirmed.version !== current.version) {
    throw new Error(
      'The learning path changed during saving. Reload before editing again.',
    )
  }

  return {
    path: confirmed,
    journey,
    checkpoint: current,
  }
}
