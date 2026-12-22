import { useEffect, useRef } from 'react'
import type { PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, BookOpen,
  GraduationCap, Sparkles, Compass,
  Target, Award, Layers, CheckCircle2,
  Play, Users, Zap
} from 'lucide-react'
import learnerImage from '../assets/learn.png'
import careerImage from '../assets/why-1.png'
import './learning-home.css'

const features = [
  {
    icon: Compass,
    title: 'Find your direction.',
    description: 'Explore structured learning paths and discover the skills that align with your goals.',
    label: 'CAREER PATHWAYS',
    link: '/courses',
  },
  {
    icon: BookOpen,
    title: 'Learn at your pace.',
    description: 'Explore courses, follow structured lessons and build knowledge one step at a time.',
    label: 'FLEXIBLE LEARNING',
    link: '/courses',
  },
  {
    icon: Target,
    title: 'Make progress visible.',
    description: 'Track completed lessons, assessments and milestones from your personal learning dashboard.',
    label: 'YOUR PROGRESS',
    link: '/dashboard',
  },
  {
    icon: Award,
    title: 'Earn your credentials.',
    description: 'Complete eligible courses and academic requirements to earn Allnova certificates.',
    label: 'RECOGNITION',
    link: '/dashboard',
  },
]

const journey = [
  {
    number: '01',
    icon: Compass,
    title: 'Discover',
    description: 'Choose a direction that inspires you.',
  },
  {
    number: '02',
    icon: BookOpen,
    title: 'Learn',
    description: 'Develop your knowledge through structured lessons.',
  },
  {
    number: '03',
    icon: Target,
    title: 'Apply',
    description: 'Challenge your understanding through assessments.',
  },
  {
    number: '04',
    icon: GraduationCap,
    title: 'Achieve',
    description: 'Complete your learning goals and earn credentials.',
  },
]

export function HomePage() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = root.current
    if (!element) return

    if (
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('al-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.08 })

    element.classList.add('al-motion-ready')
    element.querySelectorAll('[data-reveal]').forEach(
      item => observer.observe(item)
    )

    return () => {
      observer.disconnect()
      element.classList.remove('al-motion-ready')
    }
  }, [])

  function moveLight(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty(
      '--mx', `${event.clientX - rect.left}px`
    )
    event.currentTarget.style.setProperty(
      '--my', `${event.clientY - rect.top}px`
    )
  }

  return (
    <div ref={root} className="al-home">

      <section className="al-hero" onPointerMove={moveLight}>
        <div className="al-aurora al-aurora-one" aria-hidden="true" />
        <div className="al-aurora al-aurora-two" aria-hidden="true" />
        <div className="al-grid" aria-hidden="true" />

        <div className="al-hero-content">
          <div className="al-eyebrow al-enter">
            <Sparkles size={15} />
            THE NEXT GENERATION OF LEARNING
          </div>

          <h1 className="al-enter al-delay-one">
            Don't just learn.
            <span>Become extraordinary.</span>
          </h1>

          <p className="al-hero-description al-enter al-delay-two">
            Build relevant skills. Discover your potential.
            Create a future powered by what you know.
            Your next chapter starts with Allnova.
          </p>

          <div className="al-actions al-enter al-delay-three">
            <Link to="/signin" className="al-button al-button-primary">
              Start learning <ModernArrow />
            </Link>
            <Link to="/courses" className="al-button al-button-glass">
              Explore learning paths <ArrowRight size={18} />
            </Link>
          </div>

          <div className="al-hero-notes al-enter al-delay-three">
            <span><CheckCircle2 size={15} /> Structured learning</span>
            <span><CheckCircle2 size={15} /> Track your progress</span>
            <span><CheckCircle2 size={15} /> Earn credentials</span>
          </div>
        </div>

        <div className="al-stage al-enter al-delay-four">
          <div className="al-orbit al-orbit-one" aria-hidden="true" />
          <div className="al-orbit al-orbit-two" aria-hidden="true" />
          <div className="al-orbit al-orbit-three" aria-hidden="true" />

          <div className="al-dashboard">
            <div className="al-window-top">
              <div className="al-window-dots">
                <i /><i /><i />
              </div>
              <span>ALLNOVA LEARNING</span>
              <span className="al-live-dot" />
            </div>

            <div className="al-dashboard-body">
              <aside className="al-preview-sidebar">
                <strong>Learning space</strong>
                <span className="al-preview-active">
                  <Layers size={15} /> Overview
                </span>
                <span><BookOpen size={15} /> Courses</span>
                <span><Compass size={15} /> Career map</span>
                <span><Award size={15} /> Credentials</span>
              </aside>

              <div className="al-preview-main">
                <div className="al-preview-welcome">
                  <div>
                    <small>YOUR NEXT CHAPTER</small>
                    <h2>Keep growing.</h2>
                    <p>Every lesson brings you closer.</p>
                  </div>
                  <div className="al-preview-ring">
                    <Sparkles size={28} />
                  </div>
                </div>

                <div className="al-preview-metrics">
                  <div><BookOpen /><strong>Learn</strong><small>Build knowledge</small></div>
                  <div><Target /><strong>Practice</strong><small>Develop skills</small></div>
                  <div><Award /><strong>Achieve</strong><small>Earn credentials</small></div>
                </div>

                <div className="al-preview-chart">
                  <div>
                    <strong>Your learning journey</strong>
                    <small>Illustrative dashboard preview</small>
                  </div>
                  <div className="al-chart-bars" aria-hidden="true">
                    {[25, 40, 33, 58, 48, 72, 61, 84, 70, 95, 83, 100].map(
                      (height, index) => (
                        <i key={index} style={{
                          height: `${height}%`,
                          animationDelay: `${index * 90}ms`,
                        }} />
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="al-float al-float-left">
            <div className="al-float-icon"><Zap size={22} /></div>
            <div>
              <strong>Build your skills</strong>
              <small>One lesson at a time</small>
            </div>
          </div>

          <div className="al-float al-float-right">
            <div className="al-float-icon al-float-gold">
              <Award size={23} />
            </div>
            <div>
              <strong>Your credentials</strong>
              <small>Learn. Complete. Earn.</small>
            </div>
          </div>
        </div>

        <p className="al-preview-caption">
          A conceptual preview of your Allnova learning experience.
        </p>
      </section>

      <div className="al-value-strip">
        <span><BookOpen size={21} /> Learn with purpose</span>
        <span><Compass size={21} /> Find your direction</span>
        <span><Target size={21} /> Build your skills</span>
        <span><Award size={21} /> Show your progress</span>
      </div>

      <section className="al-section">
        <div className="al-section-heading" data-reveal>
          <span className="al-kicker">DESIGNED FOR YOUR FUTURE</span>
          <h2>More than courses.<br />A better way to <em>grow.</em></h2>
          <p>
            A learning experience designed around your ambitions,
            your progress and your next opportunity.
          </p>
        </div>

        <div className="al-feature-grid">
          {features.map((feature, index) => (
            <Link
              key={feature.title}
              to={feature.link}
              data-reveal
              onPointerMove={moveLight}
              className={`al-feature al-feature-${index}`}
            >
              <div className="al-feature-icon">
                <feature.icon size={28} />
              </div>
              <small>{feature.label}</small>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <span className="al-feature-arrow">
                Explore <ModernArrow />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="al-journey">
        <div className="al-section-heading" data-reveal>
          <span className="al-kicker">YOUR JOURNEY, YOUR PACE</span>
          <h2>From curiosity<br />to <em>capability.</em></h2>
          <p>Every extraordinary journey begins with a single step.</p>
        </div>

        <div className="al-journey-grid">
          {journey.map(step => (
            <div key={step.number} className="al-step" data-reveal>
              <span className="al-step-number">{step.number}</span>
              <div className="al-step-icon">
                <step.icon size={30} />
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>

        <Link to="/courses" className="al-button al-button-primary">
          Find your learning path <ArrowRight size={18} />
        </Link>
      </section>

      <section className="al-section al-story">
        <div className="al-story-image" data-reveal>
          <img src={learnerImage}
            alt="Learner developing new skills"
            loading="lazy" decoding="async" />
          <div className="al-image-label">
            <Sparkles size={20} />
            Invest in your potential.
          </div>
        </div>

        <div className="al-story-copy" data-reveal>
          <span className="al-kicker">LEARNING WITHOUT LIMITS</span>
          <h2>Your ambition.<br />Your <em>next move.</em></h2>
          <p>
            Whether you're discovering a new career direction or
            developing your existing skills, Allnova gives you
            a space to learn, track progress and keep moving forward.
          </p>

          <div className="al-story-point">
            <BookOpen />
            <div>
              <strong>Structured learning</strong>
              <p>Build understanding through organized lessons.</p>
            </div>
          </div>

          <div className="al-story-point">
            <Target />
            <div>
              <strong>Meaningful milestones</strong>
              <p>See how far you have come as you learn.</p>
            </div>
          </div>

          <div className="al-story-point">
            <Award />
            <div>
              <strong>Recognize your achievements</strong>
              <p>Earn credentials when you meet course requirements.</p>
            </div>
          </div>

          <Link to="/features" className="al-text-link">
            Discover the Allnova experience <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <section className="al-tutor-section" data-reveal>
        <div className="al-tutor-copy">
          <span className="al-kicker"><Users size={16} /> FOR EDUCATORS</span>
          <h2>Your knowledge.<br />Someone else's breakthrough.</h2>
          <p>
            Share your expertise, create structured courses and
            help the next generation of learners develop their skills.
          </p>
          <Link to="/signin" className="al-button al-button-primary">
            Join Allnova <ModernArrow />
          </Link>
        </div>

        <img src={careerImage}
          alt="Professional developing career skills"
          loading="lazy" decoding="async" />
      </section>

      <section className="al-final" data-reveal>
        <div className="al-final-glow" aria-hidden="true" />
        <Sparkles size={34} className="al-final-icon" />
        <span className="al-kicker">THE FUTURE IS YOURS TO BUILD</span>
        <h2>Start where you are.<br />Go beyond what you know.</h2>
        <p>Your next chapter is waiting. Make it extraordinary.</p>

        <div className="al-actions">
          <Link to="/signin" className="al-button al-button-primary">
            Get started <ModernArrow />
          </Link>
          <Link to="/how-it-works" className="al-button al-button-glass">
            <Play size={17} /> How it works
          </Link>
        </div>
      </section>
    </div>
  )
}


function ModernArrow() {
  return (
    <span className="al-circle-chevron" aria-hidden="true">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
        <path d="M9 6L15 12L9 18"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}
