# Robot simulation course

## Run it on a computer
`python3 -m http.server` inside this folder, then open http://localhost:8000

## Publish with GitHub Pages
1. Create a repository and upload this folder as `docs`.
2. Settings > Pages > Deploy from a branch > choose your branch and the `/docs` folder.
3. GitHub shows the public address.

Anyone with that address can see the course.

## Unit tests
- Browser (only through a web server): open `tests/index.html`

## Check on an iPhone after publishing
1. Menu and lessons read well, and progress stays after closing the browser.
2. One example from every module loads in the lesson and in full screen.
3. Scrolling past a simulation inside a lesson is comfortable.
4. Full screen: the Lesson, Help and Restart bar is above the simulation.
5. Examples 8, 11, 14 and 20: training runs without the page reloading.

The pages load their libraries from cdn.jsdelivr.net, so an internet connection is required.
