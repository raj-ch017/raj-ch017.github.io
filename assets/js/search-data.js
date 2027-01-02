// get the ninja-keys element
const ninja = document.querySelector('ninja-keys');

// add the home and posts menu items
ninja.data = [{
    id: "nav-home",
    title: "home",
    section: "Navigation",
    handler: () => {
      window.location.href = "/";
    },
  },{id: "nav-about",
          title: "about",
          description: "cat about.txt",
          section: "Navigation",
          handler: () => {
            window.location.href = "/about/";
          },
        },{id: "nav-projects",
          title: "projects",
          description: "A collection of my cool projects. The more I learn, the more this list grows.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/projects/";
          },
        },{id: "nav-cv",
          title: "CV",
          description: "A formal listing of all the things I have done so far!",
          section: "Navigation",
          handler: () => {
            window.location.href = "/cv/";
          },
        },{id: "nav-contact",
          title: "contact",
          description: "ping rajdeep",
          section: "Navigation",
          handler: () => {
            window.location.href = "/contact/";
          },
        },{id: "projects-computational-thinking-with-python",
          title: 'Computational Thinking with Python',
          description: "Four course projects with bigger questions, from credit card debt to secret messages",
          section: "Projects",handler: () => {
              window.location.href = "/projects/computational_thinking/";
            },},{id: "projects-python-case-studies",
          title: 'Python Case Studies',
          description: "Application of Python in Research",
          section: "Projects",handler: () => {
              window.location.href = "/projects/python_case_studies/";
            },},{id: "projects-scripting-in-python",
          title: 'Scripting in Python',
          description: "Five course projects taken further, from GDP to birthdays",
          section: "Projects",handler: () => {
              window.location.href = "/projects/scripting_in_python/";
            },},{id: "projects-task-fmri-analysis",
          title: 'Task-fMRI Analysis',
          description: "Predicting Personality Traits from Cognitive Task Performance",
          section: "Projects",handler: () => {
              window.location.href = "/projects/task_fmri/";
            },},];
