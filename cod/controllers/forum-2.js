/* MENU */
function myFunction(){
    document.getElementById("myDropdown").classList.toggle("show");
}
document.querySelector(".dropdown .dropbtn")?.addEventListener("click",myFunction);
window.addEventListener("click",function(event){
    if(!event.target.matches(".dropbtn")){
        document.getElementById("myDropdown").classList.remove("show");
    }
});

/* FOOTER */
document.getElementById("footerToggle").addEventListener("click",function(){
    this.parentElement.classList.toggle("footer-open");
});

/* LANGUAGE */
const languageButtons=document.querySelectorAll(".language-switch button");

function setLanguage(language){
    document.documentElement.lang=language;
    localStorage.setItem("grimnastics-language",language);

    languageButtons.forEach(button=>{
        button.classList.toggle("active",button.dataset.lang===language);
    });

    document.querySelectorAll("[data-nl][data-en]").forEach(element=>{
        const value=element.dataset[language];
        if(value!==undefined) element.innerHTML=value;
    });

    document.getElementById("username").placeholder=
        language==="nl"?"JOUW NAAM":"YOUR NAME";

    document.getElementById("messageInput").placeholder=
        language==="nl"?"SCHRIJF IETS...":"WRITE SOMETHING...";

    renderGlitchMessage();
}

languageButtons.forEach(button=>{
    button.addEventListener("click",()=>setLanguage(button.dataset.lang));
});

/* EXTREME LITTLE GLITCH */
const glitchStrip=document.getElementById("glitchStrip");
const glitchButton=document.getElementById("glitchButton");
const glitchOutput=document.getElementById("glitchOutput");
const glitchCounter=document.getElementById("glitchCounter");

let glitchCount=0;
let currentGlitchIndex=0;
let glitchTimeout=null;

const glitchMessages=[
    {
        en:"EVERYTHING IS PROBABLY FINE.",
        nl:"ALLES IS WAARSCHIJNLIJK PRIMA."
    },
    {
        en:"YOUR IDEAS HAVE BEEN LEAKED INTO THE VOID.",
        nl:"JE IDEEËN ZIJN GELEKT NAAR HET NIETS."
    },
    {
        en:"ERROR 404: NORMAL PEOPLE NOT FOUND.",
        nl:"ERROR 404: NORMALE MENSEN NIET GEVONDEN."
    },
    {
        en:"THE CHANNEL IS WATCHING YOU BLINK.",
        nl:"HET KANAAL ZIET JE KNIPPEREN."
    },
    {
        en:"PLEASE INSERT ONE UNFINISHED IDEA.",
        nl:"VOER ÉÉN ONAFGEMAAKT IDEE IN."
    },
    {
        en:"SOMEONE JUST DISTURBED THE UNIVERSE.",
        nl:"IEMAND HEEFT ZOJUIST HET UNIVERSUM VERSTOORD."
    },
    {
        en:"YOUR BRAIN HAS TOO MANY OPEN TABS.",
        nl:"JE HOOFD HEEFT TE VEEL TABBLADEN OPEN."
    },
    {
        en:"REALITY IS CURRENTLY BUFFERING.",
        nl:"DE REALITEIT IS EVEN AAN HET BUFFEREN."
    },
    {
        en:"DO NOT TRUST THE GREEN PIXELS.",
        nl:"VERTROUW DE GROENE PIXELS NIET."
    },
    {
        en:"A GRIMNASTIC HAS ENTERED THE SYSTEM.",
        nl:"EEN GRIMNASTIC IS HET SYSTEEM BINNENGEDRONGEN."
    },
    {
        en:"THE VOID HAS LEFT YOU A VOICEMAIL.",
        nl:"HET NIETS HEEFT EEN VOICEMAIL ACHTERGELATEN."
    },
    {
        en:"YOU ARE NOW 3% MORE UNPREDICTABLE.",
        nl:"JE BENT NU 3% ONVOORSPELBAARDER."
    },
    {
        en:"PLEASE REMAIN WEIRD. THANK YOU.",
        nl:"BLIJF ALSJEBLIEFT VREEMD. BEDANKT."
    },
    {
        en:"THE INTERNET IS JUST A VERY LARGE BASEMENT.",
        nl:"HET INTERNET IS GEWOON EEN HEEL GROTE KELDER."
    },
    {
        en:"SOMETHING HAS ESCAPED THE CSS.",
        nl:"ER IS IETS ONTSNAPT UIT DE CSS."
    },
    {
        en:"YOU HAVE UNLOCKED ABSOLUTELY NOTHING.",
        nl:"JE HEBT ABSOLUUT NIETS VRIJGESPEELD."
    },
    {
        en:"THE BUTTON KNOWS WHAT YOU DID.",
        nl:"DE KNOP WEET WAT JE HEBT GEDAAN."
    },
    {
        en:"PLEASE STOP FEEDING THE ALGORITHM.",
        nl:"STOP ALSJEBLIEFT MET HET VOEDEN VAN HET ALGORITME."
    },
    {
        en:"REALITY.EXE HAS STOPPED RESPONDING.",
        nl:"REALITY.EXE REAGEERT NIET MEER."
    },
    {
        en:"CONGRATULATIONS. YOU BROKE A THING.",
        nl:"GEFELICITEERD. JE HEBT IETS GESLOOPT."
    }
];

function renderGlitchMessage(){
    const language=localStorage.getItem("grimnastics-language")||"en";
    glitchOutput.textContent=glitchMessages[currentGlitchIndex][language];
}

function triggerGlitch(){
    glitchCount++;

    let nextIndex;
    do{
        nextIndex=Math.floor(Math.random()*glitchMessages.length);
    }while(nextIndex===currentGlitchIndex);

    currentGlitchIndex=nextIndex;
    renderGlitchMessage();

    glitchCounter.textContent="ERR_"+String(glitchCount).padStart(3,"0");

    glitchStrip.classList.remove("chaos","mega-chaos");
    void glitchStrip.offsetWidth;

    if(glitchCount%7===0){
        glitchStrip.classList.add("mega-chaos");
        glitchButton.textContent="YOU DID THIS.";
    }else{
        glitchStrip.classList.add("chaos");
        glitchButton.textContent=glitchCount%3===0
            ?"BREAK IT AGAIN"
            :"DISTURB THE CHANNEL";
    }

    clearTimeout(glitchTimeout);
    glitchTimeout=setTimeout(()=>{
        glitchStrip.classList.remove("chaos","mega-chaos");
        glitchButton.textContent="DISTURB THE CHANNEL";
    },750);
}

glitchButton.addEventListener("click",triggerGlitch);

/* INITIAL LANGUAGE */
setLanguage(localStorage.getItem("grimnastics-language")||"en");
