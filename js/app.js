
document.addEventListener('DOMContentLoaded', function(){
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.main-nav');
  if(toggle && nav){
    toggle.addEventListener('click', function(){
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  document.querySelectorAll('.nav-item.has-dropdown > .nav-link').forEach(function(link){
    link.addEventListener('click', function(e){
      if(window.innerWidth <= 980){
        e.preventDefault();
        link.parentElement.classList.toggle('open');
      }
    });
  });
  const path = (window.location.pathname.split('/').pop() || 'index.html').split('?')[0];
  const programPages = ['programs.html','software-quality-assurance-training.html','career-advantage-program.html','join-class.html'];
  const servicePages = ['services.html','corporate-solutions.html','corporate-support.html','workplace-advantage-program.html','software-quality-assurance-team-training.html','website-strategy-conversion-audit.html','software-testing-quality-assurance.html'];
  const talentPages = ['talent-placement.html','hire-talent.html','join-talent-network.html'];
  document.querySelectorAll('.main-nav .active, .nav-item.active').forEach(el => el.classList.remove('active'));
  function active(sel){ const el = document.querySelector(sel); if(el) el.classList.add('active'); }
  if(path === 'index.html') active('.main-nav a[href="index.html"]');
  else if(programPages.includes(path)) active('.nav-item.has-dropdown a[href="programs.html"]');
  else if(servicePages.includes(path)) active('.nav-item.has-dropdown a[href="services.html"]');
  else if(talentPages.includes(path)) active('.main-nav a[href="talent-placement.html"]');
  else if(path === 'about-us.html' || path === 'faq.html' || path === 'how-programs-work.html' || path === 'privacy-policy.html' || path === 'terms-of-use.html') active('.main-nav a[href="about-us.html"]');
  else if(path === 'contact.html') active('.main-nav a[href="contact.html"]');

  const params = new URLSearchParams(window.location.search);
  const program = params.get('program');
  if(program){ const select = document.querySelector('select[name="program"]'); if(select) select.value = program; }
  const service = params.get('service');
  if(service){ const select = document.querySelector('select[name="service"]'); if(select) select.value = service; }

  const topBtn = document.createElement('button');
  topBtn.className = 'back-to-top';
  topBtn.type = 'button';
  topBtn.setAttribute('aria-label','Scroll back to top');
  topBtn.innerHTML = '↑';
  document.body.appendChild(topBtn);
  topBtn.addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));
  window.addEventListener('scroll', () => {
    topBtn.classList.toggle('visible', window.scrollY > 650);
  }, {passive:true});

  document.querySelectorAll('form[data-form-type]').forEach(function(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.innerHTML : 'Submit';
      
      // Remove any existing status message
      const existingStatus = form.querySelector('.form-status');
      if (existingStatus) existingStatus.remove();
      
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Sending...';
      }
      
      const formType = form.getAttribute('data-form-type');
      const formData = new FormData(form);
      const data = {};
      let filePromise = Promise.resolve(null);
      
      // Check for file inputs
      const fileInput = form.querySelector('input[type="file"]');
      if (fileInput && fileInput.files && fileInput.files[0]) {
        const file = fileInput.files[0];
        filePromise = new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = function(event) {
            resolve({
              name: file.name,
              type: file.type,
              base64: event.target.result
            });
          };
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(file);
        });
      }
      
      // Collect standard form data
      formData.forEach((value, key) => {
        if (value instanceof File) return;
        data[key] = value;
      });
      
      function triggerMailtoAndRedirect() {
        if (formType === 'newsletter') {
          form.innerHTML = '<div class="form-status success" style="color: #10b981; background-color: #ecfdf5; border: 1px solid #a7f3d0; padding: 12px 16px; border-radius: 6px; font-size: 14px; line-height: 1.5; margin-top: 8px;">Subscribed successfully! Thank you.</div>';
          return;
        }
        
        const subject = `New ${formType.charAt(0).toUpperCase() + formType.slice(1)} Submission from ${data.name || data.email || 'Visitor'}`;
        let body = `Form Details:\n`;
        body += `=========================\n`;
        for (const [key, value] of Object.entries(data)) {
          const label = key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
          body += `${label}: ${value}\n`;
        }
        body += `=========================\n`;
        
        if (fileInput && fileInput.files && fileInput.files[0]) {
          body += `\nNote: Please attach your file (${fileInput.files[0].name}) to this email before sending.\n`;
        }
        
        const mailtoUrl = `mailto:info.havantage@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        
        // Open user's email client
        window.location.href = mailtoUrl;
        
        // Redirect to thank you page after a brief delay to allow mail client launch
        setTimeout(() => {
          window.location.href = `thank-you.html?formType=${formType}`;
        }, 1200);
      }

      filePromise.then((fileDetails) => {
        const payload = {
          formType: formType,
          data: data,
          file: fileDetails
        };
        
        return fetch('/api/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });
      })
      .then(response => {
        // We trigger mailto regardless of success to ensure mail is sent using sender's email client
        triggerMailtoAndRedirect();
      })
      .catch(error => {
        console.error('Error submitting to database:', error);
        // Fallback to mailto even if the database submission fails so user message is not lost
        triggerMailtoAndRedirect();
      });
    });
  });

  function closeNav(){
    if(!nav || !toggle) return;
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded','false');
    document.querySelectorAll('.nav-item.open').forEach(item => item.classList.remove('open'));
  }
  document.addEventListener('click', function(e){
    if(window.innerWidth > 980 || !nav || !toggle) return;
    if(!nav.contains(e.target) && !toggle.contains(e.target)) closeNav();
  });
  window.addEventListener('resize', function(){ if(window.innerWidth > 980) closeNav(); }, {passive:true});

  // Handle dynamic Thank You page content based on formType query parameter
  if (path === 'thank-you.html') {
    const formTypeParam = params.get('formType');
    const eyebrow = document.getElementById('ty-eyebrow');
    const title = document.getElementById('ty-title');
    const lead = document.getElementById('ty-lead');
    const stepTitle = document.getElementById('ty-step-title');
    const stepBody = document.getElementById('ty-step-body');
    const btnPrimary = document.getElementById('ty-btn-primary');
    const btnSecondary = document.getElementById('ty-btn-secondary');

    if (formTypeParam === 'contact') {
      if (eyebrow) eyebrow.textContent = 'Contact Request';
      if (title) title.textContent = 'Thank you for reaching out!';
      if (lead) lead.textContent = 'Your message has been received. Our team will review your message and get back to you shortly.';
      if (stepTitle) stepTitle.textContent = 'Need a faster response?';
      if (stepBody) stepBody.textContent = 'You can also chat with us directly on WhatsApp to get immediate answers to your inquiries.';
      if (btnPrimary) {
        btnPrimary.textContent = 'Chat on WhatsApp';
        btnPrimary.href = 'https://wa.me/2348021410492';
      }
      if (btnSecondary) btnSecondary.remove();
    } else if (formTypeParam === 'service-request') {
      if (eyebrow) eyebrow.textContent = 'Service Request';
      if (title) title.textContent = 'Request received successfully.';
      if (lead) lead.textContent = 'Thank you for your interest in Havantage. We will review your request and get in touch to discuss details soon.';
      if (stepTitle) stepTitle.textContent = 'Connect with our team';
      if (stepBody) stepBody.textContent = 'If you would like to discuss your corporate training, QA support, or auditing requirements immediately, chat with us on WhatsApp.';
      if (btnPrimary) {
        btnPrimary.textContent = 'Discuss on WhatsApp';
        btnPrimary.href = 'https://wa.me/2348021410492';
      }
      if (btnSecondary) btnSecondary.remove();
    } else if (formTypeParam === 'join-talent') {
      if (eyebrow) eyebrow.textContent = 'Talent Network';
      if (title) title.textContent = 'Profile submitted successfully!';
      if (lead) lead.textContent = 'Thank you for joining the Havantage Talent Network. We will keep your details on file and contact you when matching roles come up.';
      if (stepTitle) stepTitle.textContent = 'Stay updated';
      if (stepBody) stepBody.textContent = 'Stay connected with Havantage for professional tips, career updates, and ecosystem insights. Reach out or follow us on WhatsApp.';
      if (btnPrimary) {
        btnPrimary.textContent = 'Connect on WhatsApp';
        btnPrimary.href = 'https://wa.me/2348021410492';
      }
      if (btnSecondary) btnSecondary.remove();
    } else if (formTypeParam === 'hire-talent') {
      if (eyebrow) eyebrow.textContent = 'Talent Placement Request';
      if (title) title.textContent = 'Talent request received.';
      if (lead) lead.textContent = 'Thank you for choosing Havantage. We will review your requirements and follow up with candidate details shortly.';
      if (stepTitle) stepTitle.textContent = 'Accelerate your request';
      if (stepBody) stepBody.textContent = 'If you have an urgent hiring requirement or would like to speak directly with our recruitment coordinator, send us a message.';
      if (btnPrimary) {
        btnPrimary.textContent = 'Chat with Recruitment Lead';
        btnPrimary.href = 'https://wa.me/2348021410492';
      }
      if (btnSecondary) btnSecondary.remove();
    }
  }
});
