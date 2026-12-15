import { LinkWithChannel } from "@/ui/atoms/link-with-channel";

interface BlogCardProps {
	title: string;
	slug: string;
	date: string;
	excerpt?: string | null;
	locale: string;
	readMoreLabel: string;
}

function formatDate(dateString: string, locale: string): string {
	try {
		return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "cs-CZ", {
			year: "numeric",
			month: "long",
			day: "numeric",
		}).format(new Date(dateString));
	} catch {
		return dateString;
	}
}

export function BlogCard({ title, slug, date, excerpt, locale, readMoreLabel }: BlogCardProps) {
	return (
		<LinkWithChannel
			href={`/blog/${slug}`}
			className="group block rounded-lg border border-border bg-card p-6 shadow-xs transition-shadow hover:shadow-md"
		>
			<time dateTime={date} className="text-sm text-muted-foreground">
				{formatDate(date, locale)}
			</time>
			<h2 className="mt-2 text-xl font-semibold text-foreground transition-colors group-hover:text-primary">
				{title}
			</h2>
			{excerpt && <p className="mt-3 line-clamp-3 text-muted-foreground">{excerpt}</p>}
			<span className="mt-4 inline-block text-sm font-medium text-primary group-hover:underline">
				{readMoreLabel} &rarr;
			</span>
		</LinkWithChannel>
	);
}
