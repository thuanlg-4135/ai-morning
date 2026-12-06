import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { learningTracks } from "../../lib/learning.mjs";

export function LearningIndex({ articles }) {
  return (
    <main id="main-content" className="shell learn-main">
      <header className="learn-intro">
        <span className="eyebrow">AI MORNING / THƯ VIỆN</span>
        <h1>Thư viện thực hành</h1>
        <p>
          Những câu chuyện về công nghệ trong công việc, cùng các bài hướng dẫn
          làm phần mềm, dựng hoạt hình và thiết kế trò chơi.
        </p>
        <span className="learn-count">
          {articles.length} bài · 3 hướng khám phá
        </span>
      </header>
      <nav className="learn-tracks" aria-label="Hướng học">
        {learningTracks.map((t) => (
          <a href={`#${t.id}`} key={t.id}>
            <span>{t.mark}</span>
            {t.title}
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        ))}
      </nav>
      {learningTracks.map((t) => (
        <section className="learn-track" id={t.id} key={t.id}>
          <div className="learn-track-heading">
            <span>{t.mark}</span>
            <div>
              <h2>{t.title}</h2>
              <p>{t.description}</p>
            </div>
          </div>
          <div className="learn-cards">
            {articles
              .filter((a) => a.track === t.id)
              .map((a) => (
                <article className="learn-card" key={a.slug}>
                  <span className="eyebrow">
                    {a.format === "story" ? a.series : a.tools}
                  </span>
                  <h3>
                    <Link href={`/learn/${a.slug}/`}>{a.title}</Link>
                  </h3>
                  <p>{a.summary}</p>
                  <div className="learn-card-bottom">
                    <span>{a.practice_time}</span>
                    <Link
                      href={`/learn/${a.slug}/`}
                      aria-label={`Đọc bài: ${a.title}`}
                    >
                      {a.format === "story" ? "Đọc bài" : "Đọc & thực hành"}{" "}
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
          </div>
        </section>
      ))}
      <p className="learn-editor-note">
        Bài học có thể đọc lại bất cứ lúc nào. Thời gian thực hành là ước tính,
        không bao gồm cài đặt công cụ. Chọn một bài, hoàn thành bản nhỏ trước
        khi học tiếp.
      </p>
    </main>
  );
}
