/* ==========================================
   InterviewPrep AI
   script.js - Part 1
   DOM + Variables + Helpers
========================================== */

const API_URL = "http://127.0.0.1:8000";

/* ==========================================
   Screens
========================================== */

const homeScreen = document.getElementById("homeScreen");
const setupScreen = document.getElementById("setupScreen");
const interviewScreen = document.getElementById("interviewScreen");
const resultScreen = document.getElementById("resultScreen");
const feedbackModal = document.getElementById("feedbackModal");

/* ==========================================
   Buttons
========================================== */

const goSetup = document.getElementById("goSetup");
const startInterviewBtn = document.getElementById("startInterview");
const submitBtn = document.getElementById("submitBtn");
const nextQuestionBtn = document.getElementById("nextQuestion");
const restartBtn = document.getElementById("restartInterview");
const downloadBtn = document.getElementById("downloadReport");
const themeBtn = document.getElementById("themeBtn");
const voiceBtn = document.getElementById("voiceBtn");

/* ==========================================
   Inputs
========================================== */

const roleInput = document.getElementById("role");
const companyInput = document.getElementById("company");
const difficultyInput = document.getElementById("difficulty");
const totalQuestionsInput = document.getElementById("questions");
const answerInput = document.getElementById("answer");

/* ==========================================
   Interview UI
========================================== */

const question = document.getElementById("question");
const questionCounter = document.getElementById("questionCounter");
const loader = document.getElementById("loader");

const progressFill =
document.getElementById("progressFill");

/* ==========================================
   Feedback Modal
========================================== */

const overallScore =
document.getElementById("overallScore");

const feedbackText =
document.getElementById("feedbackText");

const communicationBar =
document.getElementById("communicationBar");

const technicalBar =
document.getElementById("technicalBar");

const confidenceBar =
document.getElementById("confidenceBar");

const communicationValue =
document.getElementById("communicationValue");

const technicalValue =
document.getElementById("technicalValue");

const confidenceValue =
document.getElementById("confidenceValue");

/* ==========================================
   Result Screen
========================================== */

const finalScore =
document.getElementById("finalScore");

const averageScore =
document.getElementById("averageScore");

const communicationAvg =
document.getElementById("communicationAvg");

const technicalAvg =
document.getElementById("technicalAvg");

const confidenceAvg =
document.getElementById("confidenceAvg");

const attemptedQuestions =
document.getElementById("attemptedQuestions");

const strengthList =
document.getElementById("strengthList");

const improvementList =
document.getElementById("improvementList");

/* ==========================================
   Variables
========================================== */

let currentQuestion = "";
let currentQuestionNumber = 1;
let totalQuestions = 10;
let recognition = null;

/* ==========================================
   Screen Helpers
========================================== */

function hideAllScreens() {

    homeScreen.classList.add("hidden");
    setupScreen.classList.add("hidden");
    interviewScreen.classList.add("hidden");
    resultScreen.classList.add("hidden");

}

function showScreen(screen) {

    hideAllScreens();

    screen.classList.remove("hidden");

}

showScreen(homeScreen);

/* ==========================================
   Loader
========================================== */

function showLoader() {

    if (loader)
        loader.classList.remove("hidden");

}

function hideLoader() {

    if (loader)
        loader.classList.add("hidden");

}

/* ==========================================
   Progress
========================================== */

function updateProgress() {

    const percentage =
        (currentQuestionNumber / totalQuestions) * 100;

    if (progressFill)
        progressFill.style.width = percentage + "%";

    if (questionCounter)
        questionCounter.innerHTML =
            `Question ${currentQuestionNumber} / ${totalQuestions}`;

}

/* ==========================================
   Typewriter Effect
========================================== */

function typeQuestion(text) {

    question.innerHTML = "";

    let i = 0;

    const timer = setInterval(() => {

        question.innerHTML += text.charAt(i);

        i++;

        if (i >= text.length)
            clearInterval(timer);

    }, 18);

}

/* ==========================================
   Toast
========================================== */

function showToast(message) {

    const toast = document.createElement("div");

    toast.className = "toast";

    toast.innerHTML = message;

    document.body.appendChild(toast);

    setTimeout(() => {

        toast.classList.add("show");

    }, 100);

    setTimeout(() => {

        toast.classList.remove("show");

        setTimeout(() => {

            toast.remove();

        }, 400);

    }, 2500);

}

/* ==========================================
   Theme
========================================== */

themeBtn.onclick = () => {

    document.body.classList.toggle("dark");

};

/* ==========================================
   Navigation
========================================== */

goSetup.onclick = () => {

    showScreen(setupScreen);

};

restartBtn.onclick = () => {

    location.reload();

};

/* ==========================================
   Welcome
========================================== */

window.onload = () => {

    showToast("🤖 Welcome to InterviewPrep AI");

};
/* ==========================================
   Start Interview
========================================== */

async function startInterview() {

    if (roleInput.value.trim() === "") {

        showToast("⚠ Please enter a job role.");

        return;

    }

    showLoader();

    try {

        const response = await fetch(
            API_URL + "/start-interview",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    role: roleInput.value,

                    company: companyInput.value,

                    difficulty: difficultyInput.value,

                    total_questions: Number(
                        totalQuestionsInput.value
                    )

                })

            }
        );

        const data = await response.json();
        console.log("API Response:", data);

        hideLoader();

        if (!response.ok) {

            showToast(data.detail || "Unable to start interview.");

            return;

        }

        currentQuestion = data.question;

        currentQuestionNumber =
            data.question_number;

        totalQuestions =
            data.total_questions;

        updateProgress();

        typeQuestion(currentQuestion);

        answerInput.value = "";

        showScreen(interviewScreen);

    }

    catch (error) {

        hideLoader();

        console.error(error);

        showToast("❌ Backend not running.");

    }

}

/* ==========================================
   Submit Answer
========================================== */

async function submitAnswer() {

    if (answerInput.value.trim() === "") {

        showToast("Please enter your answer.");

        return;

    }

    showLoader();

    submitBtn.disabled = true;

    try {

        const response = await fetch(

            API_URL + "/next-question",

            {

                method: "POST",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify({

                    answer: answerInput.value

                })

            }

        );

        const data = await response.json();

        hideLoader();

        submitBtn.disabled = false;

        if (!response.ok) {

            console.error(data);

            showToast("❌ Server Error");

            return;

        }

        /* ----------------------------
           Interview Finished
        ----------------------------- */

        if (data.finished) {

            showResult(data);

            return;

        }

        /* ----------------------------
           Save Next Question
        ----------------------------- */

        currentQuestion = data.question;

        currentQuestionNumber =
            data.question_number;

        /* ----------------------------
           Feedback Modal
        ----------------------------- */

        if (overallScore)
            overallScore.innerHTML =
                data.score + "/10";

        if (feedbackText)
            feedbackText.innerHTML =
                data.feedback;

        if (communicationValue)
            communicationValue.innerHTML =
                data.communication + "/10";

        if (technicalValue)
            technicalValue.innerHTML =
                data.technical + "/10";

        if (confidenceValue)
            confidenceValue.innerHTML =
                data.confidence + "/10";

        if (communicationBar)
            communicationBar.style.width =
                (data.communication * 10) + "%";

        if (technicalBar)
            technicalBar.style.width =
                (data.technical * 10) + "%";

        if (confidenceBar)
            confidenceBar.style.width =
                (data.confidence * 10) + "%";

        feedbackModal.classList.remove("hidden");

    }

    catch (error) {

        hideLoader();

        submitBtn.disabled = false;

        console.error(error);

        showToast("❌ Backend Error");

    }

}

/* ==========================================
   Next Question
========================================== */

function loadNextQuestion() {

    feedbackModal.classList.add("hidden");

    updateProgress();

    typeQuestion(currentQuestion);

    answerInput.value = "";

}

/* ==========================================
   Result Screen
========================================== */

function showResult(data) {

    showScreen(resultScreen);

    if (finalScore)
        finalScore.innerHTML =
            data.overall_score + "%";

    if (averageScore)
        averageScore.innerHTML =
            data.overall_score;

    if (communicationAvg)
        communicationAvg.innerHTML =
            data.communication;

    if (technicalAvg)
        technicalAvg.innerHTML =
            data.technical;

    if (confidenceAvg)
        confidenceAvg.innerHTML =
            data.confidence;

    if (attemptedQuestions)
        attemptedQuestions.innerHTML =
            data.questions_attempted;

    /* -------------------------
       Strengths
    -------------------------- */

    if (strengthList) {

        strengthList.innerHTML = "";

        data.strengths.forEach(item => {

            strengthList.innerHTML +=
                `<li>${item}</li>`;

        });

    }

    /* -------------------------
       Improvements
    -------------------------- */

    if (improvementList) {

        improvementList.innerHTML = "";

        data.improvements.forEach(item => {

            improvementList.innerHTML +=
                `<li>${item}</li>`;

        });

    }

    document.body.classList.add(
        "showFooter"
    );

}

/* ==========================================
   Event Listeners
========================================== */

startInterviewBtn.addEventListener(

    "click",

    startInterview

);

submitBtn.addEventListener(

    "click",

    submitAnswer

);

nextQuestionBtn.addEventListener(

    "click",

    loadNextQuestion

);

downloadBtn.addEventListener(

    "click",

    () => window.print()

);
/* ==========================================
   Voice Recognition
========================================== */

if ("webkitSpeechRecognition" in window) {

    recognition = new webkitSpeechRecognition();

    recognition.continuous = false;

    recognition.interimResults = false;

    recognition.lang = "en-US";

    voiceBtn.addEventListener("click", () => {

        recognition.start();

        showToast("🎤 Listening...");

    });

    recognition.onresult = (event) => {

        const transcript =
            event.results[0][0].transcript;

        answerInput.value += " " + transcript;

        showToast("✅ Voice Captured");

    };

    recognition.onerror = () => {

        showToast("❌ Voice Recognition Error");

    };

} else {

    if (voiceBtn)
        voiceBtn.style.display = "none";

}

/* ==========================================
   AI Thinking Animation
========================================== */

function showThinking() {

    question.innerHTML = "";

    let dots = 0;

    const timer = setInterval(() => {

        dots++;

        if (dots > 3)
            dots = 1;

        question.innerHTML =
            "🤖 AI is thinking" +
            ".".repeat(dots);

    }, 350);

    return timer;

}

function stopThinking(timer) {

    clearInterval(timer);

}

/* ==========================================
   Improved Typewriter
========================================== */

function typeQuestion(text) {

    question.innerHTML = "";

    let index = 0;

    const timer = setInterval(() => {

        question.innerHTML += text.charAt(index);

        index++;

        if (index >= text.length) {

            clearInterval(timer);

        }

    }, 18);

}

/* ==========================================
   Performance Badge
========================================== */

function getPerformance(score) {

    if (score >= 9)
        return "🌟 Excellent";

    if (score >= 8)
        return "🔥 Very Good";

    if (score >= 7)
        return "👍 Good";

    if (score >= 6)
        return "🙂 Average";

    return "💪 Keep Practicing";

}

/* ==========================================
   Update Result Badge
========================================== */

function updatePerformanceBadge(score) {

    const badge =
        document.getElementById("performanceBadge");

    if (!badge)
        return;

    badge.innerHTML =
        getPerformance(score);

}

/* ==========================================
   Confetti
========================================== */

function celebrate() {

    if (typeof confetti !== "function")
        return;

    confetti({

        particleCount: 180,

        spread: 90,

        origin: {

            y: 0.6

        }

    });

}

/* ==========================================
   Enhance Result Screen
========================================== */

const originalShowResult = showResult;

showResult = function(data){

    originalShowResult(data);

    updatePerformanceBadge(
        data.overall_score
    );

    celebrate();

    showToast("🏆 Interview Completed!");

};

/* ==========================================
   Keyboard Shortcut
========================================== */

answerInput.addEventListener(

    "keydown",

    function(event){

        if(

            event.ctrlKey &&

            event.key === "Enter"

        ){

            submitAnswer();

        }

    }

);

/* ==========================================
   Auto Resize Textarea
========================================== */

answerInput.addEventListener(

    "input",

    function(){

        this.style.height = "auto";

        this.style.height =
        this.scrollHeight + "px";

    }

);

/* ==========================================
   Copy Question
========================================== */

question.addEventListener(

    "dblclick",

    ()=>{

        navigator.clipboard.writeText(

            question.innerText

        );

        showToast(

            "📋 Question Copied"

        );

    }

);

/* ==========================================
   Download Report
========================================== */

downloadBtn.addEventListener(

    "click",

    ()=>{

        window.print();

    }

);

/* ==========================================
   Theme Persistence
========================================== */

const savedTheme =

localStorage.getItem("theme");

if(savedTheme==="dark"){

    document.body.classList.add("dark");

}

themeBtn.addEventListener(

    "click",

    ()=>{

        if(

            document.body.classList.contains("dark")

        ){

            localStorage.setItem(

                "theme",

                "dark"

            );

        }

        else{

            localStorage.setItem(

                "theme",

                "light"

            );

        }

    }

);

/* ==========================================
   Welcome
========================================== */

window.addEventListener(

    "load",

    ()=>{

        showToast(

            "🤖 Welcome to InterviewPrep AI"

        );

    }

);