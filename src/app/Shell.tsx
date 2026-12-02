import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { ScrollRestoration, useLoaderData } from 'react-router'
import { CommandPaletteHost } from '@/components/shell/CommandPaletteHost'
import { Pages } from '@/components/shell/Pages'
import { SiteFooter } from '@/components/shell/SiteFooter'
import { SiteHeader } from '@/components/shell/SiteHeader'
import { Toaster } from '@/components/shell/Toaster'
import { getPosts, peekPosts } from '@/lib/feed'
import { optionalModule } from '@/lib/load-failure'
import { entriesFor, isLayerSection } from '@/lib/sections'
import { FIXTURES_BASE, type Content } from '@/lib/source'
import { useLayers } from '@/lib/stack'
import { ShellContext } from './context'

const FixtureToggle = import.meta.env.DEV
  ? lazy(optionalModule(() => import('@/components/shell/FixtureToggle')))
  : null

export function Shell({ base }: { base: string }) {
  const loaded = useLoaderData() as Content
  const [paletteOpen, setPaletteOpen] = useState(false)
  const layers = useLayers()

  const [feed, setFeed] = useState(() => ({ source: loaded, posts: peekPosts(loaded) }))
  if (feed.source !== loaded) setFeed({ source: loaded, posts: peekPosts(loaded) })
  useEffect(() => {
    let live = true
    void getPosts(loaded).then((posts) => {
      if (live) setFeed({ source: loaded, posts })
    })
    return () => {
      live = false
    }
  }, [loaded])

  const content = useMemo(
    () => (feed.posts && feed.posts !== loaded.posts ? { ...loaded, posts: feed.posts } : loaded),
    [loaded, feed.posts],
  )
  const value = useMemo(
    () => ({ ...content, base, feedLoading: !feed.posts, paletteOpen, setPaletteOpen }),
    [content, base, feed.posts, paletteOpen],
  )

  const top = layers[layers.length - 1]
  useEffect(() => {
    const name = content.site.wordmark || content.site.name
    let title = name ? '' : content.site.labels.about
    if (top?.section && isLayerSection(top.section)) {
      title = content.site.labels[top.section]
      if (top.slug) {
        title =
          entriesFor(content, top.section, 'reachable').find((e) => e.slug === top.slug)?.title ??
          title
      }
    }
    document.title = [title, name].filter(Boolean).join(' · ')
  }, [content, top?.section, top?.slug])

  return (
    <ShellContext value={value}>
      <ScrollRestoration />
      <div className="flex min-h-dvh flex-col">
        <SiteHeader layers={layers} />
        <Pages layers={layers} />
        <SiteFooter />
      </div>
      <CommandPaletteHost />
      <Toaster />
      {FixtureToggle && base === FIXTURES_BASE ? (
        <Suspense>
          <FixtureToggle />
        </Suspense>
      ) : null}
    </ShellContext>
  )
}
