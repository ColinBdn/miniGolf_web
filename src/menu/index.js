function setFlex(id) {
    ele = document.getElementById(id);
    ele.style.setProperty("display", "flex")    
}
function setNone(id) {
    document.getElementById(id).style.display = "none";
}

function updateHiddenProfilePos()
{
    profilbutton = document.getElementById("profilbutton")
    var rect = profilbutton.getBoundingClientRect();
    profileButtonHeight = rect.top - rect.bottom
    
    hiddenProfile = document.getElementById("hprofile");
    hiddenProfile.style.setProperty('top',rect.top+profileButtonHeight+'px'); 
    hiddenProfile.style.setProperty('left',rect.right+'px'); 
}    


function buttonHandleMouseOver(name)
{
    if (name=='') return;
    setFlex(name)
    updateHiddenProfilePos();
}

function buttonHandleMouseOut(name)
{
    if (name=='') return;
    console.log("out")
    setNone(name)
}