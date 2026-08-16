import { FiGithub, FiLinkedin, FiTwitter } from "react-icons/fi";

export default function Footer({
  name,
  githubUrl,
  linkedinUrl,
  twitterUrl,
}: {
  name: string;
  githubUrl?: string | null;
  linkedinUrl?: string | null;
  twitterUrl?: string | null;
}) {
  return (
    <footer className="relative overflow-hidden border-t border-white/5 pt-10">
      <div className="section-container flex flex-col items-center justify-between gap-4 sm:flex-row">
        <p className="text-sm text-slate-500">
          © {new Date().getFullYear()} {name}. All rights reserved.
        </p>
        <div className="flex items-center gap-4">
          {githubUrl && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 transition hover:text-white"
            >
              <FiGithub size={18} />
            </a>
          )}
          {linkedinUrl && (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 transition hover:text-white"
            >
              <FiLinkedin size={18} />
            </a>
          )}
          {twitterUrl && (
            <a
              href={twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 transition hover:text-white"
            >
              <FiTwitter size={18} />
            </a>
          )}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none mt-8 h-10 sm:h-16 lg:h-24 xl:h-32"
      >
        <p className="w-full whitespace-nowrap text-center font-creative text-3xl font-black leading-none tracking-normal text-white/20 sm:text-5xl lg:text-7xl xl:text-8xl">
          @WEBDEVPRIYANK
        </p>
      </div>
    </footer>
  );
}
