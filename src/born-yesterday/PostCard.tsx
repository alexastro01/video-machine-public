import posts from "../../episodes/astra-born-yesterday/assets/posts.json";

type Post = (typeof posts)[number];
export const postById = new Map(posts.map((post) => [post.id, post]));

function PostActions() {
  return (
    <div className="by-actions" aria-hidden="true">
      {[
        "M21 11.5a8.5 8.5 0 0 1-8.5 8.5H11l-5 3v-5a8.5 8.5 0 1 1 15-6.5Z",
        "m2 8 4-4 4 4 M6 5v11a2 2 0 0 0 2 2h4 M22 16l-4 4-4-4 M18 19V8a2 2 0 0 0-2-2h-4",
        "M20.5 5.2a5.5 5.5 0 0 0-8.5 1 5.5 5.5 0 0 0-8.5-1C-1 10.7 6 16.8 12 21c6-4.2 13-10.3 8.5-15.8Z",
        "M6 3h12v18l-6-4-6 4z",
        "M12 16V3m-4.5 4.5L12 3l4.5 4.5M4 15v5h16v-5",
      ].map((d) => (
        <svg
          key={d}
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={d} />
        </svg>
      ))}
    </div>
  );
}

export function PostCard({
  post,
  flood = false,
}: {
  post: Post;
  flood?: boolean;
}) {
  const [before, emphasis, after] = post.parts;
  return (
    <article
      className={
        "by-post" +
        (flood ? " by-flood-post" : "") +
        (post.id === "prefer" ? " by-kind" : "")
      }
    >
      <header>
        <span className="by-avatar" aria-hidden="true">
          {post.name.charAt(0)}
        </span>
        <div className="by-account">
          <div className="by-name">{post.name}</div>
          <div className="by-handle">@{post.handle}</div>
        </div>
        <span className="by-sample">Sample post</span>
      </header>
      <div className="by-quote">
        {before}
        <strong>{emphasis}</strong>
        {after}
      </div>
      <div className="by-date">
        {new Intl.DateTimeFormat("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          timeZone: "UTC",
        }).format(new Date(post.createdAt))}
      </div>
      <PostActions />
    </article>
  );
}
