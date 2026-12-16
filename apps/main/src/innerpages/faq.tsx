import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import FAQTabs from "../components/ui/FAQTabs";
import "./articles-future.css";

const articles = [
  {
    id: 1,
    image: "/images/blog-1.png",
    title: "How to Keep Your Clients, and earn their trust",
    category: "Business",
  },
  {
    id: 2,
    image: "/images/blog-2.png",
    title: "Getting Started on Allnova: Basics of Allnova",
    category: "Guide",
  },
  {
    id: 3,
    image: "/images/blog-3.png",
    title: "Creating A Winning Gig Image: Convert Clients Easily",
    category: "Marketing",
  },
];

export default function ArticlesFAQ() {
  const reduced = useReducedMotion();

  return (
    <div className="af-wrapper">
      <section className="af-articles">
        <motion.div
          className="af-heading-row"
          initial={reduced ? false : { opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div>
            <span className="af-eyebrow">Insights</span>
            <h2>Latest <span>Articles</span></h2>
            <p>
              Check out the latest updates and free resources from Allnova.
            </p>
          </div>
          <button type="button" className="af-outline">
            View All Posts
          </button>
        </motion.div>

        <div className="af-grid">
          {articles.map((article, index) => (
            <motion.article
              key={article.id}
              className="af-card"
              initial={reduced ? false : { opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: reduced ? 0 : index * 0.12 }}
              whileHover={reduced ? {} : { y: -9 }}
            >
              <div className="af-image">
                <img
                  src={article.image}
                  alt={article.title}
                  loading="lazy"
                />
                <div className="af-image-shade" />
                <span className="af-category">
                  {article.category}
                </span>
                <span className="af-number">
                  0{article.id}
                </span>
              </div>

              <div className="af-card-body">
                <h3>{article.title}</h3>
                <button type="button" className="af-post">
                  View Post
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="af-faq">
        <motion.div
          className="af-faq-heading"
          initial={reduced ? false : { opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2>
            Frequently asked <span>questions</span>
          </h2>
          <p>
            These are the commonly asked questions on Allnovas.
            Still have some questions?
            <span className="af-email"> Email us</span>
          </p>
        </motion.div>
        <FAQTabs />
      </section>
    </div>
  );
}
