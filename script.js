// Portfolio Website Scripts - script.js

document.addEventListener('DOMContentLoaded', function() {
  
  // 1. Mobile Navigation Hamburger Menu Toggle
  const hamburger = document.getElementById('hamburger');
  const navLinksContainer = document.getElementById('nav-links');
  const navLinks = document.querySelectorAll('.nav-links a');

  if (hamburger && navLinksContainer) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinksContainer.classList.toggle('active');
    });

    // Close menu when a link is clicked
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinksContainer.classList.remove('active');
      });
    });
  }

  // 2. Sticky Header scroll styling
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // 3. Smooth scroll with offset for section headers
  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId.startsWith('#')) {
        e.preventDefault();
        const targetSection = document.querySelector(targetId);
        if (targetSection) {
          const headerHeight = header.offsetHeight;
          const targetPosition = targetSection.offsetTop - headerHeight;
          
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
        }
      }
    });
  });

  // 4. Typewriter Effect
  const words = ['Computer Science Student', 'Web Enthusiast', 'Java Learner', 'Frontend Developer'];
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  const typewriterElement = document.getElementById('typewriter');
  
  function type() {
    if (!typewriterElement) return;
    
    const currentWord = words[wordIndex];
    
    if (isDeleting) {
      typewriterElement.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;
    } else {
      typewriterElement.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;
    }
    
    let typingSpeed = 100;
    
    if (isDeleting) {
      typingSpeed /= 2; // Deleting is twice as fast
    }
    
    if (!isDeleting && charIndex === currentWord.length) {
      typingSpeed = 2000; // Pause at full word
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      typingSpeed = 500; // Pause before typing next word
    }
    
    setTimeout(type, typingSpeed);
  }
  
  // Start typewriter
  if (typewriterElement) {
    type();
  }

  // 5. Active link indicator on scroll
  const sections = document.querySelectorAll('section');
  function activeNavLink() {
    let scrollPosition = window.scrollY + 150; // offset for triggers
    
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
  window.addEventListener('scroll', activeNavLink);

  // 6. Copy Email to Clipboard Feature
  const btnCopyEmail = document.getElementById('btn-copy-email');
  const toast = document.getElementById('toast');
  const emailTextElement = document.getElementById('email-text');

  if (btnCopyEmail && emailTextElement && toast) {
    btnCopyEmail.addEventListener('click', () => {
      const email = emailTextElement.textContent.trim();
      
      navigator.clipboard.writeText(email).then(() => {
        // Show Toast Notification
        toast.classList.add('show');
        
        // Hide after 3 seconds
        setTimeout(() => {
          toast.classList.remove('show');
        }, 3000);
      }).catch(err => {
        console.error('Failed to copy text: ', err);
      });
    });
  }

  // 7. Interactive Contact Form with Web3Forms & Mailto fallback
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const web3formsKeyInput = document.getElementById('web3forms-key');

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      
      const name = document.getElementById('contact-name').value;
      const email = document.getElementById('contact-email').value;
      const message = document.getElementById('contact-message').value;
      // Inject key from config.js (window.__W3F_KEY__) at runtime
      if (web3formsKeyInput && window.__W3F_KEY__) {
        web3formsKeyInput.value = window.__W3F_KEY__;
      }
      const keyVal = web3formsKeyInput ? web3formsKeyInput.value.trim() : '';
      
      // If Web3Forms key is not set, use mailto fallback directly
      if (!keyVal || keyVal === 'YOUR_ACCESS_KEY_HERE') {
        showStatus('Opening default mail client (Gmail/Apple Mail)...', 'loading');
        
        const emailTarget = 'yeswanth4108@gmail.com';
        const subject = encodeURIComponent(`Portfolio Contact from ${name}`);
        const body = encodeURIComponent(
          `Hello Yeswanth,\n\n` +
          `You have received a new message from your portfolio site:\n\n` +
          `Name: ${name}\n` +
          `Email: ${email}\n\n` +
          `Message:\n${message}\n\n` +
          `Best regards,\n${name}`
        );
        
        const mailtoUrl = `mailto:${emailTarget}?subject=${subject}&body=${body}`;
        const tempLink = document.createElement('a');
        tempLink.href = mailtoUrl;
        tempLink.target = '_blank';
        document.body.appendChild(tempLink);
        tempLink.click();
        document.body.removeChild(tempLink);
        
        setTimeout(() => {
          showStatus('Opened mail client! Complete and send the message there.', 'success');
          contactForm.reset();
        }, 1500);
        return;
      }

      // Web3Forms API Submission
      showStatus('Sending your message...', 'loading');
      
      const formData = new FormData(contactForm);
      
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(Object.fromEntries(formData))
      })
      .then(async (response) => {
        let json = await response.json();
        if (response.status == 200) {
          showStatus('Thank you! Your message has been sent successfully.', 'success');
          contactForm.reset();
        } else {
          console.error(json);
          showStatus(json.message || 'Something went wrong. Please try again.', 'error');
        }
      })
      .catch(error => {
        console.error(error);
        showStatus('Network error. Opening your mail client as fallback...', 'loading');
        
        setTimeout(() => {
          window.location.href = `mailto:yeswanth4108@gmail.com?subject=Portfolio Message&body=${encodeURIComponent(message)}`;
          showStatus('Opened mail client fallback.', 'success');
        }, 1500);
      });
    });
  }

  function showStatus(message, className) {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.className = `form-status ${className}`;
    
    // Clear status after 6 seconds if it's a success
    if (className === 'success') {
      setTimeout(() => {
        formStatus.style.opacity = '0';
        setTimeout(() => {
          formStatus.className = 'form-status';
          formStatus.style.opacity = '1';
          formStatus.textContent = '';
        }, 300);
      }, 6000);
    }
  }

  // 8. Intersection Observer for scroll animations (reveal elements on scroll)
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target); // Trigger only once
      }
    });
  }, {
    threshold: 0.15, // trigger when 15% of the element is visible
    rootMargin: "0px 0px -50px 0px"
  });

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });

  // 9. Theme Toggle (Dark/Light Mode)
  const themeToggle = document.getElementById('theme-toggle');
  
  // Load saved theme preference from localStorage
  const savedTheme = localStorage.getItem('theme') || 'dark';
  if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
    if (themeToggle) {
      themeToggle.classList.add('active');
      themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
  }
  
  // Theme toggle button event listener
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('light-mode');
      themeToggle.classList.toggle('active');
      
      // Update icon and localStorage
      if (document.body.classList.contains('light-mode')) {
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        localStorage.setItem('theme', 'light');
      } else {
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        localStorage.setItem('theme', 'dark');
      }
      
      // Close mobile navigation menu when theme toggle is clicked
      hamburger.classList.remove('active');
      navLinksContainer.classList.remove('active');
    });
  }
});
