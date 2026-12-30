import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getAnalyticsSummary } from "@/lib/data/analytics";
import { getSubscriberCount } from "@/lib/newsletter";

export default async function AdminDashboard() {
  const supabase = await createClient();
  const [unreadRes, projectsRes, postsRes, analytics, subscriberCount] =
    await Promise.all([
      supabase
        .from("contact_submissions")
        .select("*", { count: "exact", head: true })
        .eq("is_read", false),
      supabase.from("projects").select("*", { count: "exact", head: true }),
      supabase.from("blog_posts").select("*", { count: "exact", head: true }),
      getAnalyticsSummary(),
      getSubscriberCount(),
    ]);
  const maxCountryCount = analytics.topCountries[0]?.count ?? 0;
  const maxAiReferralCount = analytics.aiReferrals[0]?.count ?? 0;

  return (
    <div className="mx-auto flex max-w-[1400px] flex-col gap-7">
      <div className="flex flex-col gap-1">
        <h1 className="font-geist text-[28px] font-semibold tracking-[-0.03em] text-white">
          Dashboard
        </h1>
        <p className="text-[13px] text-white/55">
          Portfolio overview, contact activity, and privacy-first site metrics.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
        <StatCard
          label="Unread submissions"
          value={unreadRes.count ?? 0}
          href="/admin/submissions"
        />
        <StatCard
          label="Projects"
          value={projectsRes.count ?? 0}
          href="/admin/projects"
        />
        <StatCard
          label="Blog posts"
          value={postsRes.count ?? 0}
          href="/admin/blog"
        />
        <StatCard label="Newsletter subscribers" value={subscriberCount} />
      </div>

      <div>
        <h2 className="mb-1.5 text-[16px] font-semibold text-white">
          Site visits
        </h2>
        <p className="mb-4 text-[13px] text-white/55">
          Tracked by page view (not by visitor), with a coarse country from your
          host&apos;s edge network. No IP addresses or cookies are recorded.
        </p>
        <div className="grid grid-cols-1 gap-4 tablet:grid-cols-3">
          <StatCard label="All-time views" value={analytics.total} />
          <StatCard label="Last 7 days" value={analytics.last7Days} />
          <StatCard label="Last 30 days" value={analytics.last30Days} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 desktop:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#15171c] p-6">
          <h2 className="text-[16px] font-semibold text-white">
            Top countries (last 30 days)
          </h2>
          {analytics.topCountries.length === 0 ? (
            <p className="mt-3 text-[14px] text-white/55">
              No page views recorded yet. This fills in once the site is live
              and gets real traffic.
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {analytics.topCountries.map(({ country, count }) => (
                <li key={country} className="flex items-center gap-3">
                  <span className="w-28 shrink-0 truncate text-[14px] text-white/80">
                    {country}
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-[#d6dce6]"
                      style={{
                        width: `${maxCountryCount > 0 ? (count / maxCountryCount) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <span className="w-10 shrink-0 text-right font-mono-code text-[13px] text-white/60 tabular-nums">
                    {count}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#15171c] p-6">
          <h2 className="text-[16px] font-semibold text-white">
            AI referral traffic (last 30 days)
          </h2>
          <p className="mt-1 text-[13px] text-white/55">
            Visits that arrived by clicking a link from an AI answer engine, the
            ones robots.txt explicitly allows to crawl this site.
          </p>
          {analytics.aiReferrals.length === 0 ? (
            <p className="mt-3 text-[14px] text-white/55">
              None recorded yet in the last 30 days.
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {analytics.aiReferrals.map(({ engine, count }) => (
                <li key={engine} className="flex items-center gap-3">
                  <span className="w-24 shrink-0 truncate text-[14px] text-white/80">
                    {engine}
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-[#d6dce6]"
                      style={{
                        width: `${maxAiReferralCount > 0 ? (count / maxAiReferralCount) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <span className="w-10 shrink-0 text-right font-mono-code text-[13px] text-white/60 tabular-nums">
                    {count}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  href,
}: {
  label: string;
  value: number | null;
  href?: string;
}) {
  const content = (
    <>
      <span className="text-[12px] font-medium text-white/55">{label}</span>
      <span className="mt-1 font-geist text-[32px] leading-tight font-semibold tracking-[-0.03em] text-white tabular-nums">
        {value === null ? "—" : value.toLocaleString()}
      </span>
    </>
  );

  if (!href) {
    return (
      <div className="flex flex-col rounded-2xl border border-white/10 bg-[#15171c] p-5">
        {content}
      </div>
    );
  }

  return (
    <Link
      href={href}
      className="flex flex-col rounded-2xl border border-white/10 bg-[#15171c] p-5 transition-colors hover:border-white/25 hover:bg-[#1c2028]"
    >
      {content}
    </Link>
  );
}
