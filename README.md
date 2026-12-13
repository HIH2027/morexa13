# More Than Pharmacist 13

[Arabic experience](https://hih2027.github.io/morexa13/) · [English experience](https://hih2027.github.io/morexa13/?lang=en)

An independent interaction design proposal for the Pharmacy Club at Princess Nourah bint Abdulrahman University. This is a conference concept. Dates, speakers, registration and the final program are outside this preview.

## Interaction

Scroll or swipe to follow the conference from the vial to four experiences. The chapter navigation, arrow controls and keyboard provide direct alternatives. Scroll position drives the artwork, type and particle depth. Sound effects are opt-in. The operating system's reduced motion preference disables the particle simulation and smooth transitions.

## Editing

Serve the repository root as a static site. Run `python -m http.server 8000` and open http://localhost:8000. There is no build step.

- `index.html` pairs the Arabic copy with English in each data-en attribute. Each section maps to a navigation link and one image in the same order.
- `style.css` contains typography, responsive art direction and scroll snapping.
- `app.js` handles native scrolling, touch navigation, language and sound. `motion.js` renders the particle field and entrance.
- For another host, update the social preview image URL in the document head.

## Source credits

The [original MTP13 concept](https://github.com/morethanpharmacist13/morexa13) provided the vial idea, slogan, activity themes, white event mark and Thmanyah type files. The [previous event site](https://morethanpharmacist.framer.website/) and [PNU announcement](https://pnu.edu.sa/ar/MediaCenter/News/Pages/NewsDetails.aspx?RequestID=856) provided background. The five campaign illustrations were generated for this proposal. They depict symbolic objects.

The site uses [Lucide](https://github.com/lucide-icons/lucide), IBM Plex Sans Arabic, Cormorant Garamond and Manrope. Included open-source notices are in assets. Rights to the event branding and Thmanyah fonts remain with their owners. Confirm reuse with the organizers before an official launch.

## Motion references

| Reference | What to look at |
| --- | --- |
| [Embla](https://github.com/davidjerleke/embla-carousel) and [Swiper demos](https://swiperjs.com/demos) | Touch gestures, snap positions and navigation |
| [Motion examples](https://motion.dev/examples) and [Motion source](https://github.com/motiondivision/motion) | Timing, easing and transitions |
| [GSAP showcase](https://gsap.com/showcase/) and [GSAP source](https://github.com/greensock/GSAP) | Scroll choreography and pacing |
| [Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API/Using_the_Web_Animations_API) | Browser animation playback |

The final site uses browser APIs directly. No animation framework, remote scripts, analytics or visitor accounts are required.

