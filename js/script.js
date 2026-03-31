const contactBtn = document.getElementById("contact-btn");
const contactEmail = document.getElementById("contact-email");

if (contactBtn && contactEmail) {
    contactBtn.addEventListener("click", function () {
        if (contactEmail.value.includes("@")) {
            this.innerHTML = '<i class="fa-solid fa-check mr-2"></i>Cadastrado!';
            this.classList.remove("bg-rose", "hover:bg-pink");
            this.classList.add("bg-navy");
            contactEmail.value = "";

            setTimeout(() => {
                this.innerHTML = '<i class="fa-solid fa-paper-plane mr-2"></i>Enviar';
                this.classList.remove("bg-navy");
                this.classList.add("bg-rose", "hover:bg-pink");
            }, 3000);
        } else {
            contactEmail.classList.add("border-pink");
            setTimeout(() => {
                contactEmail.classList.remove("border-pink");
            }, 1500);
        }
    });
}

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll(".fade-up").forEach((el) => {
    observer.observe(el);
});
