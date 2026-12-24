
export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="shell py-20 md:py-32">
      <div className="veil w-fit">
      <h1 className="display text-5xl md:text-6xl">This page doesn’t exist</h1>
      <p className="mt-6 text-lg text-soft">The address may have changed.</p>
      <p className="mt-2 text-lg">
        <a href="/#work" className="link">
          See all the projects
        </a>
      </p>
      </div>
    </div>
  );
}
