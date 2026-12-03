import { Form, Head, router, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    Check,
    Copy,
    Link2,
    MousePointerClick,
    Scissors,
    Sparkles,
    Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Toaster } from '@/components/ui/sonner';

interface Link {
    id: number;
    code: string;
    url: string;
    clicks: number;
    short_url: string;
    created_at: string;
}

interface Props {
    name: string;
    links: Link[];
}

export default function Index({ name, links }: Props) {
    const flash = usePage().flash as { toast?: unknown };

    useEffect(() => {
        if (typeof flash.toast === 'string') {
            toast.success(flash.toast);
        }
    }, [flash]);

    const totalClicks = useMemo(() => links.reduce((sum, link) => sum + link.clicks, 0), [links]);
    const topLink = useMemo(
        () => links.reduce<Link | null>((best, link) => (!best || link.clicks > best.clicks ? link : best), null),
        [links],
    );

    return (
        <>
            <Head title={`${name} — Short links, big impact`} />
            <Toaster position="top-center" richColors />

            <div className="relative min-h-screen overflow-hidden">
                <Background />

                <main className="relative mx-auto flex w-full max-w-4xl flex-col gap-12 px-6 py-16 sm:py-24">
                    <header className="flex flex-col items-center gap-5 text-center">
                        <div className="flex items-center gap-2.5">
                            <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-emerald-950/40">
                                <Scissors className="size-5" />
                            </div>
                            <span className="text-xl font-semibold tracking-tight">{name}</span>
                        </div>

                        <Badge
                            variant="outline"
                            className="gap-1.5 border-white/15 bg-white/5 px-3 py-1 text-xs text-muted-foreground"
                        >
                            <Sparkles className="size-3 text-emerald-300" />
                            Laravel for Go · Inertia v3 · shadcn/ui
                        </Badge>

                        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
                            Short links,{' '}
                            <span className="bg-gradient-to-r from-emerald-300 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
                                big impact.
                            </span>
                        </h1>

                        <p className="max-w-xl text-base text-muted-foreground text-pretty">
                            Drop a long URL and get a tidy short link in return. Every visit is tracked, so you can see
                            what actually gets clicked.
                        </p>
                    </header>

                    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 shadow-2xl shadow-emerald-950/40 backdrop-blur">
                        <Form action="/links" method="post" resetOnSuccess className="flex flex-col gap-2">
                            {({ errors, processing }) => (
                                <>
                                    <div className="flex flex-col gap-2 sm:flex-row">
                                        <div className="relative flex-1">
                                            <Link2 className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
                                            <Input
                                                name="url"
                                                type="url"
                                                inputMode="url"
                                                autoComplete="off"
                                                autoFocus
                                                placeholder="https://example.com/a/really/long/path"
                                                aria-invalid={Boolean(errors.url)}
                                                className="h-12 rounded-xl border-white/10 bg-black/20 pl-11 text-base placeholder:text-muted-foreground/60"
                                            />
                                        </div>

                                        <Button
                                            type="submit"
                                            size="lg"
                                            disabled={processing}
                                            className="h-12 rounded-xl bg-primary px-6 text-primary-foreground shadow-lg shadow-emerald-950/40 transition hover:bg-primary/90"
                                        >
                                            {processing ? 'Shortening…' : 'Shorten'}
                                            {!processing && <ArrowRight className="size-4" />}
                                        </Button>
                                    </div>

                                    {errors.url && <p className="px-1 text-sm text-destructive">{errors.url}</p>}
                                </>
                            )}
                        </Form>
                    </section>

                    <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <Stat label="Links created" value={links.length} />
                        <Stat label="Total clicks" value={totalClicks} />
                        <Stat
                            label="Most popular"
                            value={topLink && topLink.clicks > 0 ? `/${topLink.code}` : '—'}
                            mono
                        />
                    </section>

                    <section className="flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
                                Your links
                            </h2>
                            <Badge variant="secondary" className="rounded-full">
                                {links.length}
                            </Badge>
                        </div>

                        {links.length === 0 ? (
                            <EmptyState />
                        ) : (
                            <ul className="flex flex-col gap-3">
                                {links.map((link) => (
                                    <LinkRow key={link.id} link={link} />
                                ))}
                            </ul>
                        )}
                    </section>

                    <footer className="pt-4 text-center text-xs text-muted-foreground/70">
                        Built with Laravel for Go, Inertia, React &amp; shadcn/ui.
                    </footer>
                </main>
            </div>
        </>
    );
}

function Stat({ label, value, mono = false }: { label: string; value: string | number; mono?: boolean }) {
    return (
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-5 py-4">
            <p className="text-xs tracking-wide text-muted-foreground uppercase">{label}</p>
            <p className={`mt-1 text-2xl font-semibold ${mono ? 'font-mono text-lg' : ''}`}>{value}</p>
        </div>
    );
}

function LinkRow({ link }: { link: Link }) {
    const [copied, setCopied] = useState(false);

    async function copy() {
        try {
            await navigator.clipboard.writeText(link.short_url);
            setCopied(true);
            toast.success('Short link copied');
            window.setTimeout(() => setCopied(false), 1600);
        } catch {
            toast.error('Could not copy the link');
        }
    }

    function destroy() {
        router.delete(`/links/${link.id}`, {
            preserveScroll: true,
            onSuccess: () => toast.success('Link removed'),
        });
    }

    return (
        <li className="group flex flex-col gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-white/20 hover:bg-white/[0.05] sm:flex-row sm:items-center">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500/25 to-teal-500/25 text-emerald-200 ring-1 ring-white/10">
                <Link2 className="size-5" />
            </div>

            <div className="min-w-0 flex-1">
                <button
                    type="button"
                    onClick={copy}
                    className="inline-flex max-w-full items-center gap-1.5 font-mono text-sm font-medium text-foreground transition hover:text-emerald-300"
                    title="Copy short link"
                >
                    <span className="truncate">{prettyURL(link.short_url)}</span>
                    {copied ? (
                        <Check className="size-3.5 shrink-0 text-emerald-400" />
                    ) : (
                        <Copy className="size-3.5 shrink-0 text-muted-foreground" />
                    )}
                </button>
                <p className="mt-0.5 truncate text-xs text-muted-foreground" title={link.url}>
                    {link.url}
                </p>
            </div>

            <div className="flex items-center justify-between gap-2 sm:justify-end">
                <Badge variant="secondary" className="gap-1 rounded-full px-2.5 py-1">
                    <MousePointerClick className="size-3" />
                    {link.clicks} {link.clicks === 1 ? 'click' : 'clicks'}
                </Badge>

                <Button asChild variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                    <a href={link.short_url} target="_blank" rel="noreferrer" title="Open short link">
                        <ArrowUpRight className="size-4" />
                    </a>
                </Button>

                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={destroy}
                    title="Delete link"
                    className="text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
                >
                    <Trash2 className="size-4" />
                </Button>
            </div>
        </li>
    );
}

function EmptyState() {
    return (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-14 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-white/5 text-muted-foreground ring-1 ring-white/10">
                <Link2 className="size-5" />
            </div>
            <p className="font-medium">No links yet</p>
            <p className="max-w-xs text-sm text-muted-foreground">
                Paste a URL above to create your first short link. It only takes a second.
            </p>
        </div>
    );
}

function Background() {
    return (
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <div className="absolute -top-48 left-1/2 h-[42rem] w-[42rem] -translate-x-1/2 rounded-full bg-emerald-600/20 blur-[130px]" />
            <div className="absolute -right-32 bottom-0 h-[32rem] w-[32rem] rounded-full bg-teal-500/10 blur-[130px]" />
            <div className="absolute -left-32 top-1/3 h-[28rem] w-[28rem] rounded-full bg-cyan-400/10 blur-[130px]" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]" />
        </div>
    );
}

function prettyURL(url: string) {
    return url.replace(/^https?:\/\//, '');
}
