/**
 * Kaustubh - Portfolio Core Logic
 * Handles interactive backgrounds, text animations, page reveals, project filters, and form interactions.
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initTypewriter();
  initParticles();
  initScrollAnimations();
  initProjectFilters();
  initContactForm();
});

/* ==========================================================================
   Header & Navigation
   ========================================================================== */
function initNavbar() {
  const header = document.querySelector('.header');
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  
  // Scrolled Header Effect
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    highlightNavLink();
  });

  // Mobile Nav Menu Toggle
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      const icon = mobileToggle.querySelector('i');
      if (navMenu.classList.contains('open')) {
        icon.className = 'fa-solid fa-xmark';
      } else {
        icon.className = 'fa-solid fa-bars-staggered';
      }
    });
  }

  // Close Menu on Link Click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navMenu && navMenu.classList.contains('open')) {
        navMenu.classList.remove('open');
        const icon = mobileToggle.querySelector('i');
        if (icon) icon.className = 'fa-solid fa-bars-staggered';
      }
    });
  });

  // Highlight Current Section in Nav Bar
  const sections = document.querySelectorAll('section');
  function highlightNavLink() {
    let scrollPosition = window.scrollY + 200; // Offset for trigger point

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPosition >= top && scrollPosition < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }
}

/* ==========================================================================
   Typewriter Effect
   ========================================================================== */
class TxtRotate {
  constructor(el, toRotate, period) {
    this.toRotate = toRotate;
    this.el = el;
    this.loopNum = 0;
    this.period = parseInt(period, 10) || 2000;
    this.txt = '';
    this.tick();
    this.isDeleting = false;
  }

  tick() {
    let i = this.loopNum % this.toRotate.length;
    let fullTxt = this.toRotate[i];

    if (this.isDeleting) {
      this.txt = fullTxt.substring(0, this.txt.length - 1);
    } else {
      this.txt = fullTxt.substring(0, this.txt.length + 1);
    }

    this.el.innerHTML = '<span class="wrap">' + this.txt + '</span>';

    let that = this;
    let delta = 150 - Math.random() * 80; // Speed adjustment

    if (this.isDeleting) { delta /= 2; }

    if (!this.isDeleting && this.txt === fullTxt) {
      delta = this.period;
      this.isDeleting = true;
    } else if (this.isDeleting && this.txt === '') {
      this.isDeleting = false;
      this.loopNum++;
      delta = 500;
    }

    setTimeout(function() {
      that.tick();
    }, delta);
  }
}

function initTypewriter() {
  const elements = document.getElementsByClassName('txt-rotate');
  for (let i = 0; i < elements.length; i++) {
    let toRotate = elements[i].getAttribute('data-rotate');
    let period = elements[i].getAttribute('data-period');
    if (toRotate) {
      new TxtRotate(elements[i], JSON.parse(toRotate), period);
    }
  }
}

/* ==========================================================================
   Canvas Interactive Particle System
   ========================================================================== */
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let particlesArray = [];
  let mouse = {
    x: null,
    y: null,
    radius: 120 // Interaction distance
  };

  // Adjust canvas size to window screen dimensions
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Mouse move listener
  window.addEventListener('mousemove', (event) => {
    mouse.x = event.x;
    mouse.y = event.y;
  });

  // Mouse leaves window listener
  window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Particle Blueprint
  class Particle {
    constructor(x, y, directionX, directionY, size, color) {
      this.x = x;
      this.y = y;
      this.directionX = directionX;
      this.directionY = directionY;
      this.size = size;
      this.color = color;
    }

    // Draw particle
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
      ctx.fillStyle = this.color;
      ctx.fill();
    }

    // Update particle position & handle collision boundaries
    update() {
      // Out of bounds checks
      if (this.x > canvas.width || this.x < 0) {
        this.directionX = -this.directionX;
      }
      if (this.y > canvas.height || this.y < 0) {
        this.directionY = -this.directionY;
      }

      // Mouse repulsion physics
      let dx = mouse.x - this.x;
      let dy = mouse.y - this.y;
      let distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < mouse.radius && mouse.x !== null) {
        let force = (mouse.radius - distance) / mouse.radius;
        // Move particle away from mouse slightly
        this.x -= dx / distance * force * 3;
        this.y -= dy / distance * force * 3;
      }

      // Move particle
      this.x += this.directionX;
      this.y += this.directionY;
      this.draw();
    }
  }

  // Populate particles
  function init() {
    particlesArray = [];
    // Adjust density based on screen size
    let numberOfParticles = (canvas.width * canvas.height) / 14000;
    numberOfParticles = Math.min(numberOfParticles, 120); // Cap it for CPU sake
    
    for (let i = 0; i < numberOfParticles; i++) {
      let size = Math.random() * 2 + 1;
      let x = Math.random() * (canvas.width - size * 2 - size * 2) + size * 2;
      let y = Math.random() * (canvas.height - size * 2 - size * 2) + size * 2;
      let directionX = (Math.random() * 0.4) - 0.2;
      let directionY = (Math.random() * 0.4) - 0.2;
      // Semi-transparent light nodes
      let color = 'rgba(155, 81, 224, 0.25)';
      
      particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
    }
  }

  // Connect particles in proximity with a gradient line
  function connect() {
    let opacityValue = 1;
    for (let a = 0; a < particlesArray.length; a++) {
      for (let b = a; b < particlesArray.length; b++) {
        let dx = particlesArray[a].x - particlesArray[b].x;
        let dy = particlesArray[a].y - particlesArray[b].y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 110) {
          opacityValue = 1 - (distance / 110);
          ctx.strokeStyle = `rgba(31, 196, 243, ${opacityValue * 0.18})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
          ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
          ctx.stroke();
        }
      }
    }
  }

  // Animation Loop
  function animate() {
    requestAnimationFrame(animate);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < particlesArray.length; i++) {
      particlesArray[i].update();
    }
    connect();
  }

  init();
  animate();

  // Reset particles count on window resize
  window.addEventListener('resize', () => {
    init();
  });
}

/* ==========================================================================
   Scroll Reveal & Stats Counters
   ========================================================================== */
function initScrollAnimations() {
  const reveals = document.querySelectorAll('.reveal');
  const stats = document.querySelectorAll('.stat-num');
  let statsAnimated = false;

  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        
        // Trigger skill bars animation
        if (entry.target.classList.contains('skills-column')) {
          const fills = entry.target.querySelectorAll('.skill-bar-fill');
          fills.forEach(fill => {
            // Recapture defined style width
            const targetWidth = fill.style.width;
            fill.style.width = '0';
            setTimeout(() => {
              fill.style.width = targetWidth;
            }, 100);
          });
        }

        // Trigger about stats counters
        if (entry.target.classList.contains('about-stats') && !statsAnimated) {
          animateStats();
          statsAnimated = true;
        }
      }
    });
  }, observerOptions);

  reveals.forEach(el => observer.observe(el));

  // Add observer target to lists containing skill progress bars
  const skillCols = document.querySelectorAll('.skills-column');
  skillCols.forEach(col => observer.observe(col));

  const statsContainer = document.querySelector('.about-stats');
  if (statsContainer) observer.observe(statsContainer);

  // Counter animation logic
  function animateStats() {
    stats.forEach(stat => {
      const target = +stat.getAttribute('data-target');
      const duration = 2000; // 2 seconds
      const increment = target / (duration / 16); // 60 FPS tick speed
      
      let count = 0;
      const updateCount = () => {
        count += increment;
        if (count < target) {
          stat.innerText = Math.ceil(count);
          requestAnimationFrame(updateCount);
        } else {
          stat.innerText = target;
          // Add suffix helper (percent, plus, etc)
          if (target === 95 || target === 100) {
            stat.innerText += '%';
          } else if (target === 15 || target === 5) {
            stat.innerText += '+';
          }
        }
      };
      updateCount();
    });
  }
}

/* ==========================================================================
   Project Grid Filtering
   ========================================================================== */
function initProjectFilters() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle active button CSS
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const category = card.getAttribute('data-category');
        
        if (filterValue === 'all' || category === filterValue) {
          // Slide in and display
          card.classList.remove('hidden');
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          }, 50);
        } else {
          // Slide out and hide
          card.style.opacity = '0';
          card.style.transform = 'scale(0.8)';
          setTimeout(() => {
            card.classList.add('hidden');
          }, 300); // Sync animation speed
        }
      });
    });
  });
}

/* ==========================================================================
   Interactive Contact Form Simulation
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const btnText = submitBtn ? submitBtn.querySelector('.btn-text') : null;
  const loader = submitBtn ? submitBtn.querySelector('.loader') : null;
  const successOverlay = document.getElementById('success-overlay');
  const successClose = document.getElementById('success-close');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Trigger state change (sending animation)
    if (btnText && loader) {
      btnText.style.opacity = '0.3';
      loader.classList.remove('hidden');
      submitBtn.disabled = true;
    }

    // Mock API transmission latency
    setTimeout(() => {
      // Hide loader and disable status
      if (btnText && loader) {
        btnText.style.opacity = '1';
        loader.classList.add('hidden');
        submitBtn.disabled = false;
      }

      // Show success modal feedback
      if (successOverlay) {
        successOverlay.classList.remove('hidden');
      }
    }, 1800);
  });

  // Acknowledge click listener
  if (successClose && successOverlay) {
    successClose.addEventListener('click', () => {
      successOverlay.classList.add('hidden');
      form.reset(); // Clear input values
      
      // Force placeholder labels back down
      const formGroups = form.querySelectorAll('.form-group');
      formGroups.forEach(group => {
        const input = group.querySelector('input, textarea');
        if (input) {
          input.value = ''; // Ensure field is empty
        }
      });
    });
  }
}
