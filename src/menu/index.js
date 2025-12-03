

function buttonHandleMouseOver(self, hiddenMenuName)
{
    console.log("in", self)
    hiddenProfile = document.getElementById(hiddenMenuName);
    hiddenProfile.style.setProperty("display", "flex");

    var buttonRect = self.getBoundingClientRect();
    var hiddenProfileRect = hiddenProfile.getBoundingClientRect();
    // // console.log(buttonRect)
    
    hiddenProfile.style.setProperty('top',buttonRect.top+buttonRect.height/2-hiddenProfileRect.height/2+'px'); 
    hiddenProfile.style.setProperty('left',buttonRect.right+'px'); 
}

function buttonHandleMouseOut(self, hiddenMenuName)
{
    console.log("out", self)
    hiddenProfile = document.getElementById(hiddenMenuName);
    hiddenProfile.style.setProperty("display", "none");
}