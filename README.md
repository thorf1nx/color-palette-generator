# Frontend Mentor - Color palette generator

![Design preview for the Color palette generator coding challenge](./preview.jpg)

## Welcome! 👋

Thanks for purchasing this premium Frontend Mentor coding challenge.

[Frontend Mentor](https://www.frontendmentor.io) challenges help you improve your coding skills by building realistic projects. These premium challenges are perfect portfolio pieces, so please feel free to use what you create in your portfolio to show others.

**To do this challenge, you need a basic understanding of HTML, CSS, and JavaScript.**

## The challenge

Your challenge is to build paintbox, a color palette generator, and get it looking as close to the design as possible.

paintbox makes a five-color palette in one of five palette types, lets you lock the colors you like and generate the rest, and copies any hex code with one click. A Preview tab shows the palette on a sample web page, so you can see whether the colors work together.

The interesting part is that you never know which colors you'll get. Every palette is different, and some are pale, dark, or clashing, so the interface has to stay readable on all of them. You can use any tools you like, so if there's something you've been wanting to practice, give it a go.

Your users should be able to:

### Generating colors

- Generate a new palette with the Generate button or the space bar
- Lock any color so the next palette keeps it
- See the first locked color steer the next palette, which is built around its hue
- See a message instead of new colors when all five colors are locked
- Pick a palette type: Random, Monochrome, Analogous, Complementary, or Triadic
- Undo and redo palettes with the buttons or Cmd/Ctrl+Z and Shift+Cmd/Ctrl+Z

### Copying and sharing colors

- Copy a color's hex code by clicking it, and see a message saying what was copied
- See an error message, and no tick, if the copy fails
- Copy the whole palette as CSS variables, as hex codes, or as a link
- Keep the palette type and colors in the URL, so a refresh or a shared link opens the same palette

### Preview

- Switch between the Palette and Preview tabs
- See the palette on a sample web page, with each color given a job: page, cards, buttons, footer, or text
- Keep generating, locking, and copying while in Preview
- Switch the sample page to a dark version with the Dark preview button

### UI & accessibility

- Read every hex code and label clearly, whatever color sits behind it
- View the optimal layout for the interface depending on their device's screen size
- See hover and focus states for all interactive elements on the page
- Use the whole app with only a keyboard
- Hear new colors, copies, and palette type changes announced on their screen reader

## How the app behaves

The designs show every state, and the interaction spec in your design download shows how the app moves between them: what triggers each change, how long it takes, and what keyboard and screen reader users get. A few rules change what you build, so they're here too:

- A locked color never changes, fades, or moves when new colors arrive.
- With all five colors locked, Generate changes nothing and shows the message "All five colours are locked. Unlock one to get new colours."
- Picking a palette type keeps the colors on screen. The next Generate uses the new type.
- If the clipboard refuses a copy, show "Couldn't copy #87294D. Try again." and no tick.
- Text and controls on a color switch between white and the design's dark ink, `#1B1F24`, whichever has more contrast against that color. The hex codes are set large on purpose: no pair of inks reaches 4.5:1 on every color the generator can make, but large text only needs 3:1, which every color clears.

### Preview jobs

- The colors take their jobs by brightness, not by position. The lightest is the page and the darkest is the text. Of the three in between, the lightest is the cards, the most colorful is the buttons, and the last is the footer.
- To find the most colorful, take each color's highest red, green, or blue value and subtract its lowest. The bigger the difference, the more colorful the color.
- Text on each fill uses the page or the text color, whichever contrasts more. If neither reaches 4.5:1, use black or white.
- Dark preview reverses the jobs, so the darkest color becomes the page and the lightest becomes the text.

## Making new colors

Each palette starts from one hue: a position on the color wheel from 0 to 360, where 0 is red, 120 is green, and 240 is blue. The palette type decides the five hues, and a lightness band decides how light and how strong each color is.

### Hues

The starting hue is the first locked color's hue. If nothing is locked, pick one at random. Here's what each palette type does with it:

- **Random:** any five hues, spread out so no two hues are close. Locks don't steer Random.
- **Monochrome:** all five use the starting hue.
- **Analogous:** neighbors on the wheel, 20 apart.
- **Complementary:** three on the starting hue and two on its opposite, 180 away.
- **Triadic:** three hues spaced evenly around the wheel, 120 apart, with two of them used twice.

A locked color keeps its place in the pattern, and the others are worked out around it.

### Lightness

The five colors run from lightest to darkest, left to right (top to bottom on phones). Each one picks a random lightness and saturation inside its band:

| Color | Lightness | Saturation |
|---|---|---|
| 1 (lightest) | 85–91% | 22–50% |
| 2 | 68–76% | 34–70% |
| 3 | 46–54% | 42–72% |
| 4 | 32–40% | 42–80% |
| 5 (darkest) | 17–25% | 30–66% |

Every palette has a very light color and a very dark one, which gives you a background and a text color to start from. A locked color keeps the band closest to its lightness, and the unlocked colors share the rest.

### Neighbors that look the same

Sometimes two colors side by side come out almost identical. When that happens, throw the palette away and make another one. Deciding what counts as "almost identical" is up to you, and the contrast ratio between neighbors is a good place to start.

## Test palette

Check every screen against this palette. Its neighbors are close in brightness, so it shows whether your swatches stay easy to tell apart: `#E2D6E6`, `#77DC4C`, `#601527`, `#986934`, `#84B0DB`.

## Data

`data.json` holds the first palette the app opens on, plus the five palette types with their names and descriptions. The rest is logic for you to write. You can import the file straight into your JavaScript (`import data from './data.json' with { type: 'json' }`) or fetch it, which needs a local server.

## Ideas to test yourself

- Expand each color into a 50 to 950 scale of tints and shades, and export it as CSS custom properties or a Tailwind `@theme` block
- Add a one-click fix for any text pair that fails contrast, nudging the color's lightness until it passes WCAG AA
- Add an app dashboard to the Preview tab beside the landing page, with a sidebar, stat cards, and a table, to test the palette in denser UI
- Pull a palette from a photo the user uploads, by sampling its pixels on a canvas and grouping similar colors
- Generate a DESIGN.md file from the palette that a coding agent can follow, with each color's role, the text pairs that pass contrast, and the light and dark mappings. If you've built the tint and shade scales, include those too
- Let users sign up and save their favorite palettes to their account, so they can come back to them on any device

### Want some support on the challenge?

[Join our community](https://www.frontendmentor.io/community) and ask questions in the **#help** channel.

## Where to find everything

Your task is to build out the project to the Figma design file provided. You can download the design file on the platform. **Please be sure not to share it with anyone else.** The design download also includes an interaction spec and short videos showing each interaction playing. There are a couple of `.gitignore` files in this starter to keep the design files out of your repo, so please leave them in place.

All the required assets for this project are in the `/assets` folder. The icons, logo, and sample-page landscapes are already exported and optimized as SVGs. The logo's dots, the Fellside mark, and the landscapes take their colors from CSS custom properties, so put their SVG code inline when you want them to follow the palette. The starter `index.html` lists the property names. We also include variable and static font files for Funnel Sans and Funnel Display. You can either link to Google Fonts or use the local font files to host the fonts yourself.

The design system in the design file has all the details on the colors, fonts, spacing, and styles used in this project. Our fonts always come from [Google Fonts](https://fonts.google.com/).

The starter `index.html` already contains the static written content from the design, with comments marking where the dynamic content goes. Building the HTML structure around it is part of the challenge.

## Using AI coding assistants

We've included two files to help you if you're using AI coding assistants (like Claude, GitHub Copilot, Cursor, etc.) while working on this challenge:

- `AGENTS.md` - Contains detailed instructions for AI assistants on how to help you with this challenge. It's tailored to this challenge's difficulty level, so the AI will provide guidance appropriate to your learning stage, offering more support for beginner challenges and encouraging more independence on advanced ones.
- `CLAUDE.md` - A pointer file that directs Claude-based tools to the AGENTS.md instructions.

**How to use them:** You don't need to do anything! These files are automatically detected by most AI coding tools. The AI will read them and adjust its behavior to be a better learning partner, guiding you toward solutions rather than just giving you the answers.

**Note:** These files are designed to help you *learn*, not to do the work for you. The AI is instructed to ask questions, give hints, and explain concepts rather than writing complete solutions.

## Building your project

Feel free to use any workflow that you feel comfortable with. Below is a suggested process, but do not feel like you need to follow these steps:

1. Separate the `starter-code` from the rest of this project and rename it to something meaningful for you. Initialize the codebase as a public repository on [GitHub](https://github.com/). Creating a repo will make it easier to share your code with the community if you need help. If you're not sure how to do this, [have a read-through of this Try Git resource](https://try.github.io/). **⚠️ IMPORTANT ⚠️: There are already a couple of `.gitignore` files in this project. Please do not remove them or change the content of the files. If you create a brand new project, please use the `.gitignore` files provided in your new codebase. This is to avoid the accidental upload of the design files to GitHub. With these premium challenges, please be sure not to share the design files in your GitHub repo. Thanks!**
2. Configure your repository to publish your code to a web address. This will also be useful if you need some help during a challenge as you can share the URL for your project with your repo URL. There are a number of ways to do this, and we provide some recommendations below.
3. Look through the designs to start planning out how you'll tackle the project. This step is crucial to help you think ahead for CSS classes to create reusable styles.
4. Before adding any styles, structure your content with HTML. Writing your HTML first can help focus your attention on creating well-structured content.
5. Write out the base styles for your project, including general content styles, such as `font-family` and `font-size`.
6. Start adding styles to the top of the page and work down. Only move on to the next section once you're happy you've completed the area you're working on.

## Deploying your project

As mentioned above, there are many ways to host your project for free. Our recommended hosts are:

- [GitHub Pages](https://pages.github.com/)
- [Vercel](https://vercel.com/)
- [Netlify](https://www.netlify.com/)

You can host your site using one of these solutions or any of our other trusted providers. [Read more about our recommended and trusted hosts](https://www.frontendmentor.io/guides/hosting-your-solution).

## Create a custom `README.md`

We strongly recommend overwriting this `README.md` with a custom one. We've provided a template inside the [`README-template.md`](./README-template.md) file in this starter code.

The template provides a guide for what to add. A custom `README` will help you explain your project and reflect on your learnings. Please feel free to edit our template as much as you like.

Once you've added your information to the template, delete this file and rename the `README-template.md` file to `README.md`. That will make it show up as your repository's README file.

## Submitting your solution

Submit your solution on the platform for the rest of the community to see. Follow our ["Complete guide to submitting solutions"](https://www.frontendmentor.io/guides/how-to-submit-solutions) for tips on how to do this.

Remember, if you're looking for feedback on your solution, be sure to ask questions when submitting it. The more specific and detailed you are with your questions, the higher the chance you'll get valuable feedback from the community.

**⚠️ IMPORTANT ⚠️: With these premium challenges, please be sure not to upload the design files to GitHub when you're submitting to the platform and sharing it around. If you've created a brand new project, the easiest way to do that is to copy across the `.gitignore` provided in this starter project.**

## Sharing your solution

There are multiple places you can share your solution:

1. Share your solution page in the **#finished-projects** channel of our [community](https://www.frontendmentor.io/community).
2. Share on [X (formerly Twitter)](https://x.com/frontendmentor) and mention **@frontendmentor**, including the repo and live URLs in your post. We'd love to take a look at what you've built and help share it around.
3. Share your solution on [LinkedIn](https://www.linkedin.com/company/frontend-mentor/).
4. Blog about your experience building your project. Writing about your workflow, technical choices, and talking through your code is a brilliant way to reinforce what you've learned. Great platforms to write on are [dev.to](https://dev.to/), [Hashnode](https://hashnode.com/), and [CodeNewbie](https://community.codenewbie.org/).

We provide templates to help you share your solution once you've submitted it on the platform. Please do edit them and include specific questions when you're looking for feedback.

The more specific you are with your questions the more likely it is that another member of the community will give you feedback.

## Got feedback for us?

We love receiving feedback! We're always looking to improve our challenges and our platform. So if you have anything you'd like to mention, please email hi[at]frontendmentor[dot]io.

**Have fun building!** 🚀
