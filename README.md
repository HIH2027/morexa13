# More Than Pharmacist 13

[Arabic experience](https://hih2027.github.io/morexa13/) · [English experience](https://hih2027.github.io/morexa13/?lang=en)

An independent interaction design proposal for the Pharmacy Club at Princess Nourah bint Abdulrahman University. This is a conference concept. Dates, speakers, registration and the final program are outside this preview.

## Interaction

The conference is presented as the MOREXA13 formula. Drag the vial sideways to read the back label. The active ingredient is participation. Four chapters follow, numbered I to IV. Tap the lens, touch the microphone, stretch an atom and link the rings. Near the end the five objects assemble into XIII. Three separate shakes in the opening scene unlock the gold edition. Triple-tapping the cap provides an alternative. The browser remembers only the unlock flag.

Scroll continuously to move from the vial through four conference themes and into the card designer. The top navigation links to each part. Native scrolling controls object rotation, disassembly and reassembly. Drag sideways to rotate the object. Tap the vial on a mobile device to enable tilt where permission is needed. Audio effects respond to movement and scrolling after browser activation. There is no music. The operating system's reduced motion preference disables the continuous motion.

Create a 1080 × 1350 PNG with your name, role, optional affiliation and photo. The page processes the photo in memory. On iPhone or iPad, press and hold the image in the save preview to add it to Photos. File sharing opens the native share sheet where supported. Select the installed app and confirm the post. Desktop fallback saves the PNG and opens the composer for manual attachment. No social credentials or uploads are stored here.

The animated option encodes a four-second silent video locally with WebCodecs and [mp4-muxer](https://github.com/Vanilagy/mp4-muxer). A MediaRecorder fallback uses an available format. The number printed after LOT is decorative and can repeat. It is not a registration ID.

## Editing

Serve the repository root as a static site. Run `python -m http.server 8000` and open http://localhost:8000. There is no build step.

- `index.html` pairs the Arabic copy with English in each data-en attribute. Each section maps to a navigation link and one image in the same order.
- `style.css` and `studio.css` cover the bilingual story and card editor.
- `app.js` connects native scrolling, gesture handling and language selection. `models.js` and `motion.js` build and draw the 3D objects with a local Three.js module. The original illustrations provide a fallback without WebGL 2. `bubbles.js` draws foreground particles.
- `interaction.js` connects motion permission, tilt and audio. `cards.js` handles image creation, download and sharing.
- For another host, update the social preview image URL in the document head.

## Source credits

The transparent [PNU monogram](https://pnu.edu.sa/Style%20Library/DGA/public/images/pnu-logo-icon-only.svg) is rendered in the lower-right foil treatment. The [university identity page](https://pnu.edu.sa/ar/AboutUniversity/Pages/VisualIdentity.aspx) provides the full university logo lockups.

The [original MTP13 concept](https://github.com/morethanpharmacist13/morexa13) provided the vial idea, slogan, activity themes, white event mark and Thmanyah type files. The [previous event site](https://morethanpharmacist.framer.website/) and [PNU announcement](https://pnu.edu.sa/ar/MediaCenter/News/Pages/NewsDetails.aspx?RequestID=856) provided background. The five campaign illustrations were generated for this proposal. They depict symbolic objects.

The site uses [Three.js](https://github.com/mrdoob/three.js) 0.187.0, [Lucide](https://github.com/lucide-icons/lucide), IBM Plex Sans Arabic, Cormorant Garamond and Manrope. The vial sound adapts [Water + glass bottle, sloshing 1 by giddster](https://freesound.org/people/giddster/sounds/386427/) under CC0. Included open-source notices are in assets. Rights to the event branding and Thmanyah fonts remain with their owners. Confirm reuse with the organizers before an official launch.

## Motion references

| Reference | What to look at |
| --- | --- |
| [Codrops camera choreography](https://tympanus.net/codrops/2025/11/19/how-to-build-cinematic-3d-scroll-experiences-with-gsap/) | Easing, viewing intervals and transitions |
| [Motion scroll](https://motion.dev/docs/scroll) and [Lenis](https://github.com/darkroomengineering/lenis) | Synchronizing scroll and rendering while retaining native touch behavior |
| [Embla](https://github.com/davidjerleke/embla-carousel) and [Swiper demos](https://swiperjs.com/demos) | Touch gestures, snap positions and navigation |
| [Motion examples](https://motion.dev/examples) and [Motion source](https://github.com/motiondivision/motion) | Timing, easing and transitions |
| [GSAP showcase](https://gsap.com/showcase/) and [GSAP source](https://github.com/greensock/GSAP) | Scroll choreography and pacing |
| [Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API/Using_the_Web_Animations_API) | Browser animation playback |

The final site uses local assets and native scrolling, with no remote scripts, analytics or visitor accounts.
