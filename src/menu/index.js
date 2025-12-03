function buttonEnter(self, hiddenMenuName)
{
    recalculateIfNeeded();
    let button = self.children[0];
    button.classList.add('hover');
    self.classList.add('hover');
    button.style.setProperty("background", "#02ac13");
    if (hiddenMenuName == '') return;

    let hiddenProfile = document.getElementById(hiddenMenuName);
    if (hiddenProfile.style.getPropertyValue("display") == "flex")
    {
        console.log("else");
        return;
    }

    hiddenProfile.style.setProperty("display", "flex");

    let divRect = self.getBoundingClientRect();
    let hiddenProfileRect = hiddenProfile.getBoundingClientRect();

    let vh = Math.min(document.documentElement.clientHeight || 0, window.innerHeight || 0);
    let maxTop = vh-hiddenProfileRect.height*1.05;
    let targetTop = buttonStartPos+Array.from(sideButtons.children).indexOf(self)*buttonGap + buttonHeight/2 - hiddenProfileRect.height/2;
    let top = Math.min(maxTop, targetTop);

    hiddenProfile.style.setProperty('top',top+'px'); 
    hiddenProfile.style.setProperty('left',divRect.right+'px'); 
}


function buttonLeave(self, hiddenMenuName)
{
    var button = self.children[0];
    self.classList.remove('hover');
    button.classList.remove('hover');
    button.style.removeProperty("background", "#02ac13");
    if (hiddenMenuName == '') return;
    hiddenProfile = document.getElementById(hiddenMenuName);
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
    sideButtons = document.getElementsByClassName("sideButtons")[0];
    let button1 = sideButtons.children[0];
    let button2 = sideButtons.children[1];
    buttonStartPos = button1.getBoundingClientRect().y;
    buttonHeight = button1.getBoundingClientRect().height;
    buttonGap = button2.getBoundingClientRect().y - button1.getBoundingClientRect().y;
}


let shouldRecalculate = true;
window.addEventListener('resize', function(event)
{
    shouldRecalculate = true;
}, true);