function buttonEnter(self, hiddenMenuName)
{
    recalculateIfNeeded();
    const button = self.children[0];
    button.classList.add('hover');
    self.classList.add('hover');
    button.style.setProperty("background", "#02ac13");
    if (hiddenMenuName == '') return;

    const hiddenProfile = document.getElementById(hiddenMenuName);
    if (hiddenProfile.style.getPropertyValue("display") == "flex")
    {
        console.log("else");
        return;
    }
    
    hiddenProfile.style.setProperty("display", "flex");
    const divRect = self.getBoundingClientRect();
    const hiddenProfileRect = hiddenProfile.getBoundingClientRect();
    const sideButtons = document.getElementById("sideButtons")
    const maxTop = vh-hiddenProfileRect.height*1.05;

    if (mobileLayout)
    {
        const nbButtons = sideButtons.children.length;
        const targetTop = buttonStartPos+(nbButtons)*buttonGap+buttonGap*1/(15*ratio*ratio*ratio*ratio);
        const top = Math.min(maxTop, targetTop);
        hiddenProfile.style.setProperty('top',top+'px'); 
        hiddenProfile.style.setProperty('left',vw/2-hiddenProfileRect.width/2+'px'); 
    }
    else
    {
        const targetTop = buttonStartPos+Array.from(sideButtons.children).indexOf(self)*buttonGap + buttonHeight/2 - hiddenProfileRect.height/2;
        const top = Math.min(maxTop, targetTop);
    
        hiddenProfile.style.setProperty('top',top+'px'); 
        hiddenProfile.style.setProperty('left',divRect.right+'px'); 
    }
}


function buttonLeave(self, hiddenMenuName)
{
    var button = self.children[0];
    self.classList.remove('hover');
    button.classList.remove('hover');
    button.style.removeProperty("background", "#02ac13");
    if (hiddenMenuName == '') return;
    const hiddenProfile = document.getElementById(hiddenMenuName);
    hiddenProfile.style.setProperty("display", "none");
}


function hiddenEnter(self, buttonName)
{
    let button = document.getElementById(buttonName);
    let buttonDiv = button.parentElement;
    button.classList.add('hover');
    buttonDiv.classList.add('hover');
    self.style.setProperty("display", "flex");
    button.style.setProperty("background", "#02ac13");
}


function hiddenLeave(self, buttonName)
{
    let button = document.getElementById(buttonName);
    let buttonDiv = button.parentElement;
    self.style.setProperty("display", "none");  
    button.classList.remove('hover');
    buttonDiv.classList.remove('hover');
    button.style.removeProperty("background", "#02ac13");
}




function recalculateIfNeeded()
{
    if (!shouldRecalculate) return;
    shouldRecalculate = false;
    const sideButtons = document.getElementById("sideButtons");
    const button1 = sideButtons.children[0];
    const button2 = sideButtons.children[1];
    buttonStartPos = button1.getBoundingClientRect().y;
    buttonHeight = button1.getBoundingClientRect().height;
    buttonGap = button2.getBoundingClientRect().y - button1.getBoundingClientRect().y;
    vh = Math.min(document.documentElement.clientHeight || 0, window.innerHeight || 0);
    vw = Math.min(document.documentElement.clientWidth || 0, window.innerWidth || 0);
    ratio = vw/vh;
}

function checkMobile()
{
    recalculateIfNeeded();
    shouldRecalculate = true
    mobileLayout = ratio<0.7;
    if (mobileLayout)
    {
        setMobile();
    }
    else
    {
        setDesktop();
    }
}
function setMobile()
{
    const container = document.getElementById("container");
    container.style.setProperty("justify-content", "center")
    container.style.setProperty("height", "40vh")

    const sideButtonsDiv = document.getElementById("sideButtons");
    sideButtonsDiv.style.setProperty("align-items", "center");
    sideButtonsDiv.style.setProperty("width", "75vmin");


    const sheet = document.styleSheets[0];
    for (const rule of sheet.cssRules)
    {
        if (rule.selectorText === '#sideButtons div.hover')
            rule.style.paddingRight = 'unset';
        if (rule.selectorText === '#sideButtons button.hover')
            rule.style.transform = 'scaleX(1.2)';
    }
}

function setDesktop()
{
    let container = document.getElementById("container");
    container.style.removeProperty("justify-content")
    container.style.setProperty("height", "70vh")

    const sideButtonsDiv = document.getElementById("sideButtons");
    sideButtonsDiv.style.removeProperty("align-items")
    sideButtonsDiv.style.setProperty("width", "60vmin");

    const sheet = document.styleSheets[0];
    for (const rule of sheet.cssRules)
    {
        if (rule.selectorText === '#sideButtons div.hover')
            rule.style.paddingRight = '14vmin';
        if (rule.selectorText === '#sideButtons button.hover')
            rule.style.transform = 'scaleX(1.2) translateX(6vmin)';
    }
}

let buttonStartPos;
let buttonHeight;
let buttonGap;
let vh;
let vw;
let ratio;
let shouldRecalculate = true;
let mobileLayout = false;
window.buttonEnter = buttonEnter;
window.buttonLeave = buttonLeave;
window.hiddenEnter = hiddenEnter;
window.hiddenLeave = hiddenLeave;

recalculateIfNeeded();
checkMobile();

window.addEventListener('resize', function(event)
{
    shouldRecalculate = true;
    checkMobile();
}, true);



