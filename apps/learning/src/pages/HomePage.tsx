import { LearningShowcase } from '../components/LearningShowcase'
import { useEffect, useRef } from 'react'
import './premium-landing.css'
import { useNavigate } from 'react-router-dom'
import dashboardPreviewImage from '../assets/home-hero.png'
import AvatarImage from '../assets/commu.png'
import learningPreviewImage from '../assets/learn.png'
import jobReadyImage from '../assets/why-1.png'

import {
	allnovaItems,
	communityTestimonial,
  featureHighlights,
  heroContent,
  // highlights,
	jobReadyProblems,
	learningSteps,
  partners,
	regularAppItems,
} from '../constants/homeContent.tsx'
import { CommunitySection } from '../components/CommunitySection.tsx'
import { FeatureHighlightsSection } from '../components/FeatureHighlightsSection.tsx'
import { HomeHeroSection } from '../components/HomeHeroSection.tsx'
import { HowItWorksSection } from '../components/HowItWorksSection.tsx'
import { JobReadySection } from '../components/JobReadySection.tsx'
import { LearningSection } from '../components/LearningSection.tsx'
import { PartnerLogosSection } from '../components/PartnerLogosSection.tsx'
import { WhyAllnovaSection } from '../components/WhyAllnovaSection.tsx'
import { StatsSection } from '../components/StatsSection.tsx'

export function HomePage() {
  const navigate = useNavigate()
  const landing = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = landing.current
    if (!root) return

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    )

    if (reduced.matches) return

    const sections = root.querySelectorAll(
      '.premium-section'
    )

    let observer: IntersectionObserver | undefined

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('premium-visible')
            observer?.unobserve(entry.target)
          }
        })
      }, { threshold: 0.08 })

      sections.forEach(section => {
        section.classList.add('premium-reveal')
        observer?.observe(section)
      })
    }

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || reduced.matches) return

      const hero = root.querySelector<HTMLElement>(
        '.premium-hero'
      )

      if (!hero) return

      const rect = hero.getBoundingClientRect()

      hero.style.setProperty(
        '--pointer-x',
        `${event.clientX - rect.left}px`
      )

      hero.style.setProperty(
        '--pointer-y',
        `${event.clientY - rect.top}px`
      )
    }

    root.addEventListener('pointermove', move, {
      passive: true
    })

    return () => {
      observer?.disconnect()
      root.removeEventListener('pointermove', move)
      sections.forEach(section => {
        section.classList.remove('premium-reveal')
      })
    }
  }, [])

  return (
		<div ref={landing} className="premium-landing">
			<div className="premium-section premium-hero"><HomeHeroSection
				title={heroContent.title}
				description={heroContent.description}
				imageSrc={dashboardPreviewImage}
				imageAlt="Allnova dashboard preview"
				onExploreCourses={() => navigate("/courses")}
				onOpenDashboard={() => navigate("/dashboard")}
                                showPreview={false}
			/><LearningShowcase /></div>

			<div className="premium-section premium-partners"><PartnerLogosSection partners={partners} /></div>

			<div className="premium-section premium-features"><FeatureHighlightsSection
					features={featureHighlights}
					paddingClassName="px-2 py-10 sm:px-3 md:px-4 lg:px-5 lg:pt-32 lg:pb-48"
					fullBleed
				/></div>
			<div className="premium-section premium-how"><HowItWorksSection /></div>

			<div className="premium-section premium-comparison"><WhyAllnovaSection
					regularAppItems={regularAppItems}
					allnovaItems={allnovaItems}
				/></div>
			<div className="premium-section premium-learning"><LearningSection
				steps={learningSteps}
				imageSrc={learningPreviewImage}
				imageAlt="Learner developing practical tech skills"
			/></div>
			<div className="premium-section premium-community"><CommunitySection
				testimonial={communityTestimonial}
				imageSrc={AvatarImage}
				imageAlt="Allnova learners collaborating as a community"
			/></div>
			<div className="premium-section premium-career"><JobReadySection
				problems={jobReadyProblems}
				imageSrc={jobReadyImage}
				imageAlt="Learner preparing for job-ready skills"
			/></div>

			<div className="premium-final mt-8 rounded-3xl bg-neutral-975 p-12 text-neutral-50 md:p-8">
				<div className="premium-section premium-hero"><HomeHeroSection
					title={heroContent.title}
					description={heroContent.description}
					imageSrc={dashboardPreviewImage}
					imageAlt="Allnova dashboard preview"
					showPreview={false}
					titleClassName="text-white"
					descriptionClassName="text-white/90"
					badgeClassName="border-white/15 bg-white"
					actions={[
						{
							label: "Start Learning",
							onClick: () => navigate("/courses"),
							variant: "primary",
							className: "rounded-none hover:text-white",
						},
						{
							label: "Explore Dashboard",
							onClick: () => navigate("/dashboard"),
							variant: "secondary",
							endIcon: <PremiumChevron />,
							className: "rounded-none",
						},
					]}
				/></div>
			</div>

			<div className="premium-section premium-stats"><StatsSection /></div>
		</div>
	);
}

function PremiumChevron() {
  return (
    <span className="premium-chevron" aria-hidden="true">
      <svg width="17" height="17"
        viewBox="0 0 24 24" fill="none">
        <path d="M9 6L15 12L9 18"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round" />
      </svg>
    </span>
  )
}
