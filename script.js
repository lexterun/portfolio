
const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector(".menu-toggle");
const mobileNav = document.querySelector(".mobile-nav");
const navLinks = [...document.querySelectorAll("[data-nav-link]")];
const sections = [...document.querySelectorAll("main section[id]")];
const revealItems = document.querySelectorAll(".reveal");
const contactForm = document.querySelector("[data-contact-form]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.getElementById("year").textContent = new Date().getFullYear();

let previousY = window.scrollY;
let ticking = false;

function updateHeader() {
  const currentY = window.scrollY;
  header.classList.toggle("is-scrolled", currentY > 24);
  header.classList.toggle(
    "is-hidden",
    currentY > previousY &&
      currentY > 150 &&
      !mobileNav.classList.contains("is-open")
  );
  previousY = currentY;
  ticking = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (!ticking) {
      window.requestAnimationFrame(updateHeader);
      ticking = true;
    }
  },
  { passive: true }
);

function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  mobileNav.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  mobileNav.classList.toggle("is-open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

mobileNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

if ("IntersectionObserver" in window && !reducedMotion) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -45px" }
  );

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min((index % 4) * 70, 210)}ms`;
    revealObserver.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle(
            "is-active",
            link.getAttribute("href") === `#${entry.target.id}`
          );
        });
      });
    },
    { rootMargin: "-30% 0px -55%", threshold: 0 }
  );

  sections.forEach((section) => sectionObserver.observe(section));
}

document.querySelectorAll(".magnetic").forEach((element) => {
  if (reducedMotion || window.matchMedia("(pointer: coarse)").matches) return;

  element.addEventListener("mousemove", (event) => {
    const rect = element.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    element.style.transform = `translate(${x * 0.07}px, ${y * 0.1}px)`;
  });

  element.addEventListener("mouseleave", () => {
    element.style.transform = "";
  });
});

const idDisplay = document.querySelector("[data-id-display]");
const idCard = document.querySelector("[data-id-card]");
const lanyard = document.querySelector("[data-lanyard]");

if (idDisplay && idCard && lanyard) {
  const ribbonPaths = [
    lanyard.querySelector("[data-lanyard-shadow]"),
    lanyard.querySelector("[data-lanyard-ribbon]"),
    lanyard.querySelector("[data-lanyard-edge]"),
  ];
  const leftGuide = lanyard.querySelector("#lanyard-left-guide");
  const rightGuide = lanyard.querySelector("#lanyard-right-guide");
  const pin = lanyard.querySelector("[data-lanyard-pin]");
  const frontFace = idCard.querySelector("[data-id-front]");
  const backFace = idCard.querySelector("[data-id-back]");
  const frontToggle = idCard.querySelector("[data-id-flip-front]");
  const backToggle = idCard.querySelector("[data-id-flip-back]");
  let flipped = false;
  let tapCandidate = false;
  let moved = false;
  let downX = 0;
  let downY = 0;

  function flipId() {
    const previousFace = flipped ? backFace : frontFace;
    const moveFocus = previousFace.contains(document.activeElement);
    flipped = !flipped;
    const nextFace = flipped ? backFace : frontFace;
    const nextToggle = flipped ? backToggle : frontToggle;
    nextFace.inert = false;
    nextFace.removeAttribute("aria-hidden");
    idCard.classList.toggle("is-flipped", flipped);
    if (moveFocus) nextToggle.focus({ preventScroll: true });
    previousFace.inert = true;
    previousFace.setAttribute("aria-hidden", "true");
  }

  frontToggle.addEventListener("click", (event) => {
    if (event.detail === 0) flipId();
  });
  backToggle.addEventListener("click", flipId);
  lanyard.querySelectorAll("[data-lanyard-print]").forEach((printPath) => {
    for (let i = 0; i < 12; i++) {
      const mark = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
      mark.setAttribute("fill", "#e35959");
      mark.textContent = "◆";
      const name = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
      name.setAttribute("fill", "#ffc637");
      name.textContent = " ACLC";
      printPath.append(mark, name, " COLLEGE　");
    }
  });
  const gravity = 1600;
  const restY = 145;
  const cordStiffness = 42;
  const cordDamping = 7.8;
  const airDamping = 0.7;
  const physicsStep = 1 / 120;
  const heroSection = idDisplay.closest(".hero");
  const siteHeader = document.querySelector(".site-header");
  let anchorY = 0;
  let restLength = restY;
  let cordSlackLength = restLength - gravity / cordStiffness;
  let x = 0;
  let y = restY;
  let velocityX = 0;
  let velocityY = 0;
  let cardAngle = 0;
  let cardAngularVelocity = 0;
  let dragging = false;
  let pointerId = null;
  let gripX = 0;
  let gripY = 0;
  let previousPointerX = 0;
  let previousPointerY = 0;
  let previousPointerTime = 0;
  let frame = 0;
  let lastFrame = 0;
  let physicsRemainder = 0;

  function curvePath(points) {
    const [a, b, c, d] = points;
    return `M ${a.x} ${a.y} C ${b.x} ${b.y}, ${c.x} ${c.y}, ${d.x} ${d.y}`;
  }

  function ribbonOutline([a, b, c, d]) {
    const left = [];
    const right = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const u = 1 - t;
      const px = u ** 3 * a.x + 3 * u ** 2 * t * b.x + 3 * u * t ** 2 * c.x + t ** 3 * d.x;
      const py = u ** 3 * a.y + 3 * u ** 2 * t * b.y + 3 * u * t ** 2 * c.y + t ** 3 * d.y;
      const dx = 3 * u ** 2 * (b.x - a.x) + 6 * u * t * (c.x - b.x) + 3 * t ** 2 * (d.x - c.x);
      const dy = 3 * u ** 2 * (b.y - a.y) + 6 * u * t * (c.y - b.y) + 3 * t ** 2 * (d.y - c.y);
      const length = Math.hypot(dx, dy) || 1;
      const halfWidth = (26 - 13 * t ** 3) / 2;
      const nx = -dy / length * halfWidth;
      const ny = dx / length * halfWidth;
      left.push(`${px + nx} ${py + ny}`);
      right.push(`${px - nx} ${py - ny}`);
    }
    return `M ${left.join(" L ")} L ${right.reverse().join(" L ")} Z`;
  }

  function positionAnchor() {
    // Use layout offsets so the reveal transform cannot shift the anchor.
    let displayTop = 0;
    let element = idDisplay;
    while (element && element !== heroSection) {
      displayTop += element.offsetTop;
      element = element.offsetParent;
    }
    const availabilityCenter = (siteHeader?.offsetHeight ?? 86) / 2;
    const nextAnchor = window.matchMedia("(max-width: 900px)").matches
      ? -32
      : Math.min(0, availabilityCenter - displayTop);
    const atRest = x === 0 && y === restY && velocityX === 0 && velocityY === 0;
    anchorY = nextAnchor;
    restLength = restY - anchorY;
    cordSlackLength = Math.max(1, restLength - gravity / cordStiffness);
    if (!atRest) wakeId();
    renderId();
  }

  function renderId() {
    const width = idDisplay.clientWidth;
    const svgScale = width / 360;
    const anchorX = 180;
    const distance = Math.hypot(x, y - anchorY);
    const clipHalfWidth = 5.5;
    const clipAttachY = -60;
    const leftEndX = anchorX + x / svgScale - clipHalfWidth * Math.cos(cardAngle) - clipAttachY * Math.sin(cardAngle) / svgScale;
    const rightEndX = anchorX + x / svgScale + clipHalfWidth * Math.cos(cardAngle) - clipAttachY * Math.sin(cardAngle) / svgScale;
    const leftEndY = y + clipAttachY * Math.cos(cardAngle) - clipHalfWidth * Math.sin(cardAngle);
    const rightEndY = y + clipAttachY * Math.cos(cardAngle) + clipHalfWidth * Math.sin(cardAngle);
    const lagX = Math.max(-28, Math.min(28, velocityX * 0.035)) / svgScale;
    const lagY = Math.max(-20, Math.min(24, velocityY * 0.025));
    const slackSag = Math.min(58, Math.max(0, restLength - distance) * 0.36);
    const sway = Math.max(-30, Math.min(30, x * 0.12)) / svgScale;
    const leftStart = anchorX - 24;
    const rightStart = anchorX + 24;
    const controlY = anchorY + (y - anchorY) * 0.43 + slackSag;
    const leftCurve = [
      { x: leftStart, y: anchorY + 4 },
      { x: leftStart + sway * 0.3, y: controlY - lagY },
      { x: leftEndX - lagX, y: anchorY + (leftEndY - anchorY) * 0.72 + slackSag },
      { x: leftEndX, y: leftEndY },
    ];
    const rightCurve = [
      { x: rightStart, y: anchorY + 4 },
      { x: rightStart + sway * 0.3, y: controlY - lagY },
      { x: rightEndX - lagX, y: anchorY + (rightEndY - anchorY) * 0.72 + slackSag },
      { x: rightEndX, y: rightEndY },
    ];
    const fabricShape = `${ribbonOutline(leftCurve)} ${ribbonOutline(rightCurve)}`;
    leftGuide.setAttribute("d", curvePath(leftCurve));
    rightGuide.setAttribute("d", curvePath([...rightCurve].reverse()));
    pin.setAttribute("transform", `translate(${anchorX} ${anchorY + 4})`);

    idCard.style.setProperty("--x", `${x}px`);
    idCard.style.setProperty("--y", `${y}px`);
    idCard.style.setProperty("--angle", `${cardAngle}rad`);
    idCard.style.setProperty("--card-tilt-x", `${Math.max(-9, Math.min(9, -velocityY * 0.025))}deg`);
    idCard.style.setProperty("--card-tilt-y", `${Math.max(-10, Math.min(10, velocityX * 0.035))}deg`);
    ribbonPaths.forEach((path, index) => {
      path.setAttribute("d", fabricShape);
      if (index === 0) path.setAttribute("transform", "translate(0 3)");
    });
  }

  function animateId(time) {
    frame = 0;
    const elapsed = lastFrame ? Math.min((time - lastFrame) / 1000, 0.05) : 0;
    lastFrame = time;

    if (!dragging && elapsed > 0) {
      physicsRemainder += elapsed;
      while (physicsRemainder >= physicsStep) {
        const distance = Math.max(1, Math.hypot(x, y - anchorY));
        const directionX = x / distance;
        const directionY = (y - anchorY) / distance;
        const radialVelocity = velocityX * directionX + velocityY * directionY;
        const extension = Math.max(0, distance - cordSlackLength);
        const tension = Math.max(0, cordStiffness * extension + cordDamping * radialVelocity);
        const accelerationX = -directionX * tension;
        const accelerationY = gravity - directionY * tension;

        velocityX += accelerationX * physicsStep;
        velocityY += accelerationY * physicsStep;
        const airLoss = Math.exp(-airDamping * physicsStep);
        velocityX *= airLoss;
        velocityY *= airLoss;
        x += velocityX * physicsStep;
        y += velocityY * physicsStep;

        const angularAcceleration = -(gravity / 165) * Math.sin(cardAngle) - 1.7 * cardAngularVelocity;
        cardAngularVelocity += angularAcceleration * physicsStep;
        cardAngle += cardAngularVelocity * physicsStep;

        if (Math.hypot(x, y - anchorY) > restLength * 2.5) {
          const cappedDistance = restLength * 2.5;
          x = directionX * cappedDistance;
          y = anchorY + directionY * cappedDistance;
          const outwardSpeed = velocityX * directionX + velocityY * directionY;
          if (outwardSpeed > 0) {
            velocityX -= directionX * outwardSpeed * 1.15;
            velocityY -= directionY * outwardSpeed * 1.15;
          }
        }
        physicsRemainder -= physicsStep;
      }
      if (Math.abs(x) < 0.8 && Math.abs(y - restY) < 0.8 && Math.abs(velocityX) < 0.8 && Math.abs(velocityY) < 0.8 && Math.abs(cardAngle) < 0.005 && Math.abs(cardAngularVelocity) < 0.03) {
        x = 0;
        y = restY;
        velocityX = 0;
        velocityY = 0;
        cardAngle = 0;
        cardAngularVelocity = 0;
        physicsRemainder = 0;
        lastFrame = 0;
      }
    }

    renderId();
    if (dragging || Math.abs(x) > 0.8 || Math.abs(y - restY) > 0.8 || Math.abs(velocityX) > 0.8 || Math.abs(velocityY) > 0.8 || Math.abs(cardAngle) > 0.005 || Math.abs(cardAngularVelocity) > 0.03) {
      frame = window.requestAnimationFrame(animateId);
    }
  }

  function wakeId() {
    if (!frame) frame = window.requestAnimationFrame(animateId);
  }

  function pointerPosition(event, useGrip = true) {
    const rect = idDisplay.getBoundingClientRect();
    let pointerX = event.clientX - rect.left - rect.width / 2;
    let pointerY = event.clientY - rect.top;

    if (useGrip) {
      const cosine = Math.cos(cardAngle);
      const sine = Math.sin(cardAngle);
      pointerX -= gripX * cosine - gripY * sine;
      pointerY -= gripX * sine + gripY * cosine;
    }

    return { x: pointerX, y: pointerY };
  }

  idDisplay.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest("a, [data-id-flip-back]")) return;
    const onCard = event.target.closest("[data-id-card]");
    const onLanyard = event.target.closest("[data-lanyard]");
    if (!onCard && !onLanyard) return;

    event.preventDefault();
    tapCandidate = Boolean(onCard);
    moved = false;
    downX = event.clientX;
    downY = event.clientY;
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    const displayRect = idDisplay.getBoundingClientRect();
    const pivotX = displayRect.left + displayRect.width / 2 + x;
    const pivotY = displayRect.top + y;
    const dx = event.clientX - pivotX;
    const dy = event.clientY - pivotY;
    gripX = dx * Math.cos(cardAngle) + dy * Math.sin(cardAngle);
    gripY = -dx * Math.sin(cardAngle) + dy * Math.cos(cardAngle);

    dragging = true;
    pointerId = event.pointerId;
    previousPointerX = event.clientX;
    previousPointerY = event.clientY;
    previousPointerTime = performance.now();
    velocityX = 0;
    velocityY = 0;
    cardAngularVelocity = 0;
    idCard.classList.add("is-dragging");
    heroSection?.classList.add("is-id-dragging");
    (flipped ? backToggle : frontToggle).focus({ preventScroll: true });
    idDisplay.setPointerCapture(event.pointerId);
    renderId();
  });

  idDisplay.addEventListener("pointermove", (event) => {
    if (!dragging || event.pointerId !== pointerId) return;
    if (!moved && Math.hypot(event.clientX - downX, event.clientY - downY) < 6) return;
    moved = true;
    const now = performance.now();
    const elapsed = Math.max(0.008, (now - previousPointerTime) / 1000);
    const measuredX = (event.clientX - previousPointerX) / elapsed;
    const measuredY = (event.clientY - previousPointerY) / elapsed;
    const previousX = x;
    const previousY = y;
    const position = pointerPosition(event);
    x = position.x;
    y = position.y;
    velocityX = velocityX * 0.25 + measuredX * 0.75;
    velocityY = velocityY * 0.25 + measuredY * 0.75;

    const targetAngle = Math.max(-0.28, Math.min(0.28, -measuredX * 0.0009 - measuredY * 0.00012));
    const follow = 1 - Math.exp(-18 * elapsed);
    cardAngle += (targetAngle - cardAngle) * follow;
    cardAngularVelocity = (x - previousX) * 0.0015 - (y - previousY) * 0.0008;
    previousPointerX = event.clientX;
    previousPointerY = event.clientY;
    previousPointerTime = now;
    renderId();
  });

  function releaseId(event) {
    if (!dragging || (event && event.pointerId !== pointerId)) return;
    const isTap = event?.type === "pointerup" && tapCandidate && !moved &&
      Math.hypot(event.clientX - downX, event.clientY - downY) < 6;
    dragging = false;
    pointerId = null;
    tapCandidate = false;
    velocityX = Math.max(-1300, Math.min(1300, velocityX));
    velocityY = Math.max(-1300, Math.min(1300, velocityY));
    idCard.classList.remove("is-dragging");
    heroSection?.classList.remove("is-id-dragging");
    lastFrame = 0;
    physicsRemainder = 0;
    wakeId();
    if (isTap) flipId();
  }

  idDisplay.addEventListener("pointerup", releaseId);
  idDisplay.addEventListener("pointercancel", releaseId);
  idDisplay.addEventListener("lostpointercapture", releaseId);
  idCard.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      velocityX += event.key === "ArrowLeft" ? -260 : 260;
      velocityY -= 80;
      wakeId();
    }
  });

  positionAnchor();
  window.addEventListener("resize", positionAnchor, { passive: true });
  if ("ResizeObserver" in window && heroSection) {
    const anchorObserver = new ResizeObserver(positionAnchor);
    anchorObserver.observe(heroSection);
  }
}

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(contactForm);
  const name = formData.get("name").trim();
  const email = formData.get("email").trim();
  const message = formData.get("message").trim();
  const subject = encodeURIComponent(`Project inquiry from ${name}`);
  const body = encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\n\nProject details:\n${message}`
  );
  const note = contactForm.querySelector(".form-note");

  note.textContent = "Opening your email app...";
  window.location.href = `mailto:hello@dexterpamplona.design?subject=${subject}&body=${body}`;
});
