const SUPABASE_URL="https://tdkscvugebioxpeqoeut.supabase.co";
const SUPABASE_KEY="sb_publishable_1UXu9y7EDbqn2lii2bRAow_j20nEfpL";
const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{
    auth:{
        persistSession:true,
        autoRefreshToken:true
    }
});

const form=document.getElementById("messageForm");
const messagesContainer=document.getElementById("messages");
const usernameInput=document.getElementById("username");
const messageInput=document.getElementById("messageInput");
const mediaInput=document.getElementById("mediaInput");
const mediaPreview=document.getElementById("mediaPreview");
const removeMediaButton=document.getElementById("removeMedia");
const uploadStatus=document.getElementById("uploadStatus");

const USERNAME_KEY="grimnasticUsername";
const MAX_FILE_SIZE=20*1024*1024;
const MEDIA_BUCKET="forum-media";
const ALLOWED_MEDIA_TYPES=new Set([
    "image/jpeg","image/png","image/gif","image/webp","image/avif",
    "video/mp4","video/webm","video/quicktime"
]);

function isSupportedMedia(file){
    return ALLOWED_MEDIA_TYPES.has(file.type);
}

let currentUserId=null;
let loading=false;
let previewUrl=null;
let isAdmin=false;
let adminCode="";

const adminLoginForm=document.getElementById("adminLoginForm");
const adminCodeInput=document.getElementById("adminCode");
const adminStatus=document.getElementById("adminStatus");
const adminToggle=document.getElementById("adminToggle");
const adminPanel=document.getElementById("adminPanel");
let failedAdminAttempts=0;

adminToggle.addEventListener("click",function(){
    if(failedAdminAttempts>=3)return;
    adminLoginForm.hidden=!adminLoginForm.hidden;
    if(!adminLoginForm.hidden)adminCodeInput.focus();
});

usernameInput.value=localStorage.getItem(USERNAME_KEY)||"";

usernameInput.addEventListener("input",function(){
    localStorage.setItem(USERNAME_KEY,usernameInput.value.trim());
});

function currentLanguage(){
    return localStorage.getItem("grimnastics-language")||"en";
}

function showError(error){
    console.error("FORUM ERROR:",error);
    alert(currentLanguage()==="nl"
        ?`OOPS! ER GING IETS MIS: ${error?.message||"ONBEKENDE FOUT"}`
        :`OOPS! SOMETHING WENT WRONG: ${error?.message||"UNKNOWN ERROR"}`);
}

function formatDate(date){
    return new Date(date).toLocaleString("nl-NL");
}

/* SERVER-VERIFIED ADMIN CODE */
async function callAdmin(action,payload={}){
    const {data,error}=await db.functions.invoke("forum-admin",{
        body:{code:adminCode,action,...payload}
    });
    if(error){
        let message=error.message||"Admin action failed";
        try{
            const response=error.context;
            if(response&&typeof response.clone==="function"){
                const details=await response.clone().json();
                if(details?.error)message=details.error;
            }
        }catch{}
        throw new Error(message);
    }
    if(data?.error)throw new Error(data.error);
    return data;
}

adminLoginForm.addEventListener("submit",async function(event){
    event.preventDefault();
    const code=adminCodeInput.value.trim();
    adminStatus.textContent="CHECKING CODE...";

    try{
        const {data,error}=await db.functions.invoke("forum-admin",{
            body:{code,action:"verify"}
        });
        if(error||!data?.valid)throw error||new Error("Invalid code");

        adminCode=code;
        isAdmin=true;
        adminCodeInput.value="";
        adminLoginForm.hidden=true;
        adminToggle.hidden=true;
        adminStatus.textContent="ADMIN TOOLS UNLOCKED FOR THIS TAB.";
        await loadMessages();
    }catch(error){
        adminCode="";
        isAdmin=false;
        if(error?.context?.status===401||error?.status===401){
            failedAdminAttempts++;
            const remaining=3-failedAdminAttempts;
            adminStatus.textContent=remaining>0
                ?`CODE NOT ACCEPTED. ${remaining} ATTEMPT${remaining===1?"":"S"} LEFT.`
                :"ADMIN ACCESS DISABLED.";
            if(failedAdminAttempts>=3){
                adminPanel.hidden=true;
            }
        }else if(error?.context?.status===404||error?.status===404){
            adminStatus.textContent="ADMIN FUNCTION IS NOT DEPLOYED IN SUPABASE YET.";
        }else if(error?.context?.status===429||error?.status===429){
            adminStatus.textContent="ADMIN ACCESS LOCKED FOR 15 MINUTES.";
            adminPanel.hidden=true;
        }else{
            adminStatus.textContent="ADMIN CHECK UNAVAILABLE. TRY AGAIN LATER.";
        }
    }
});

/* MEDIA PREVIEW */
mediaInput.addEventListener("change",function(){
    const file=mediaInput.files[0];
    clearPreview();

    if(!file)return;

    if(!isSupportedMedia(file)){
        alert("PLEASE CHOOSE A JPG, PNG, GIF, WEBP, AVIF, MP4, WEBM OR MOV FILE.");
        mediaInput.value="";
        return;
    }

    if(file.size>MAX_FILE_SIZE){
        alert("THIS FILE IS TOO LARGE. MAXIMUM SIZE IS 20 MB.");
        mediaInput.value="";
        return;
    }

    previewUrl=URL.createObjectURL(file);

    const element=document.createElement(
        file.type.startsWith("video/")?"video":"img"
    );

    element.src=previewUrl;

    if(file.type.startsWith("video/")){
        element.controls=true;
        element.playsInline=true;
        element.preload="metadata";
    }else{
        element.alt="Preview of selected image";
    }

    mediaPreview.appendChild(element);
    mediaPreview.style.display="block";
    removeMediaButton.style.display="inline-block";

    uploadStatus.style.display="block";
    uploadStatus.textContent=
        file.name+" · "+(file.size/1024/1024).toFixed(2)+" MB";
});

function clearPreview(){
    if(previewUrl){
        URL.revokeObjectURL(previewUrl);
        previewUrl=null;
    }
    mediaPreview.innerHTML="";
    mediaPreview.style.display="none";
    removeMediaButton.style.display="none";
    uploadStatus.style.display="none";
    uploadStatus.textContent="";
}

removeMediaButton.addEventListener("click",function(){
    mediaInput.value="";
    clearPreview();
});

/* START ANONYMOUS USER */
async function startForum(){
    messagesContainer.textContent="CONNECTING TO THE CHANNEL...";

    try{
        const {data:sessionData,error:sessionError}=await db.auth.getSession();
        if(sessionError)throw sessionError;

        let session=sessionData.session;

        if(!session){
            const {data,error}=await db.auth.signInAnonymously();
            if(error)throw error;
            session=data.session;
        }

        if(!session)throw new Error("Anonymous session unavailable.");

        currentUserId=session.user.id;

        await loadMessages();

        db.channel("grimnastic-channel")
            .on("postgres_changes",{
                event:"*",schema:"public",table:"forum_posts"
            },loadMessages)
            .on("postgres_changes",{
                event:"*",schema:"public",table:"forum_replies"
            },loadMessages)
            .subscribe();

    }catch(error){
        console.error("START FORUM ERROR:",error);
        messagesContainer.textContent=
            "OOPS! THE CHANNEL COULD NOT LOAD. CHECK THE BROWSER CONSOLE.";
    }
}

/* LOAD MESSAGES */
async function loadMessages(){
    if(loading||!currentUserId)return;
    loading=true;

    try{
        const {data:posts,error}=await db
            .from("forum_posts")
            .select("*")
            .order("created_at",{ascending:false});

        if(error)throw error;

        const {data:replies,error:replyError}=await db
            .from("forum_replies")
            .select("*")
            .order("created_at",{ascending:true});

        if(replyError)throw replyError;

        displayMessages(posts||[],replies||[]);

    }catch(error){
        console.error("LOAD MESSAGES ERROR:",error);
        messagesContainer.textContent=
            "OOPS! THE CHANNEL COULD NOT LOAD. CHECK THE BROWSER CONSOLE.";
    }finally{
        loading=false;
    }
}

/* POST MEDIA */
function createPostMedia(post){
    if(!post.media_path)return null;

    const {data}=db.storage.from(MEDIA_BUCKET).getPublicUrl(post.media_path);
    if(!data||!data.publicUrl)return null;

    const wrapper=document.createElement("div");
    wrapper.className="message-media";

    let mediaElement;

    if(post.media_type&&post.media_type.startsWith("video/")){
        mediaElement=document.createElement("video");
        mediaElement.controls=true;
        mediaElement.playsInline=true;
        mediaElement.preload="metadata";
    }else{
        mediaElement=document.createElement("img");
        mediaElement.alt="Photo shared in the channel";
        mediaElement.loading="lazy";
    }

    mediaElement.src=data.publicUrl;
    wrapper.appendChild(mediaElement);
    return wrapper;
}

/* ACTION BUTTONS */
function createActionButton(label,className,action){
    const button=document.createElement("button");
    button.className=className;
    button.textContent=label;
    button.type="button";
    button.addEventListener("click",action);
    return button;
}

/* EDIT POST */
async function editMessage(post){
    const updated=prompt("EDIT YOUR MESSAGE:",post.content);
    if(updated===null)return;

    const content=updated.trim();
    if(!content)return;

    try{
        if(isAdmin){
            await callAdmin("edit-post",{id:post.id,content});
            await loadMessages();
            return;
        }
        const {error}=await db
            .from("forum_posts")
            .update({content})
            .eq("id",post.id);

        if(error)throw error;
        await loadMessages();
    }catch(error){
        console.error("EDIT MESSAGE ERROR:",error);
        showError(error);
    }
}

/* EDIT REPLY */
async function editReply(reply){
    const updated=prompt("EDIT YOUR REPLY:",reply.content);
    if(updated===null)return;

    const content=updated.trim();
    if(!content)return;

    try{
        if(isAdmin){
            await callAdmin("edit-reply",{id:reply.id,content});
            await loadMessages();
            return;
        }
        const {error}=await db
            .from("forum_replies")
            .update({content})
            .eq("id",reply.id);

        if(error)throw error;
        await loadMessages();
    }catch(error){
        console.error("EDIT REPLY ERROR:",error);
        showError(error);
    }
}

/* DISPLAY MESSAGES */
function displayMessages(posts,replies){
    messagesContainer.innerHTML="";

    if(posts.length===0){
        const empty=document.createElement("p");
        empty.className="empty-message";
        empty.textContent=currentLanguage()==="nl"
            ?"NOG GEEN BERICHTEN. WEES DE EERSTE."
            :"NO MESSAGES YET. BE THE FIRST.";
        messagesContainer.appendChild(empty);
        return;
    }

    posts.forEach(function(post){
        const box=document.createElement("div");
        box.className="message";

        const name=document.createElement("h3");
        name.className="message-name";
        name.textContent=post.username;

        if(isAdmin){
            const adminLabel=document.createElement("span");
            adminLabel.className="admin-label";
            adminLabel.textContent="ADMIN VIEW";
            name.appendChild(adminLabel);
        }

        const text=document.createElement("p");
        text.className="message-text";
        text.textContent=post.content;

        const media=createPostMedia(post);

        const date=document.createElement("p");
        date.className="message-date";
        date.textContent=formatDate(post.created_at);

        box.appendChild(name);
        box.appendChild(text);
        if(media)box.appendChild(media);
        box.appendChild(date);

        /* POST OWNER OR ADMIN ACTIONS */
        if(post.user_id===currentUserId||isAdmin){
            box.appendChild(createActionButton(
                isAdmin?"ADMIN / EDIT MESSAGE":"EDIT MESSAGE",
                "edit-button",
                ()=>editMessage(post)
            ));

            box.appendChild(createActionButton(
                isAdmin?"ADMIN / DELETE MESSAGE":"DELETE MESSAGE",
                "delete-button",
                ()=>deleteMessage(post.id,isAdmin)
            ));
        }

        /* REPLIES */
        const repliesContainer=document.createElement("div");
        repliesContainer.className="replies";

        const repliesTitle=document.createElement("h4");
        repliesTitle.textContent=currentLanguage()==="nl"?"REACTIES":"REPLIES";
        repliesContainer.appendChild(repliesTitle);

        replies.filter(reply=>reply.post_id===post.id).forEach(function(reply){
            const replyBox=document.createElement("div");
            replyBox.className="reply";

            const replyName=document.createElement("strong");
            replyName.textContent=reply.username;

            const replyText=document.createElement("p");
            replyText.textContent=reply.content;

            const replyDate=document.createElement("small");
            replyDate.textContent=formatDate(reply.created_at);

            replyBox.append(replyName,replyText,replyDate);

            if(reply.user_id===currentUserId||isAdmin){
                replyBox.appendChild(createActionButton(
                    isAdmin?"ADMIN / EDIT REPLY":"EDIT REPLY",
                    "edit-button",
                    ()=>editReply(reply)
                ));

                replyBox.appendChild(createActionButton(
                    isAdmin?"ADMIN / DELETE REPLY":"DELETE REPLY",
                    "delete-button",
                    ()=>deleteReply(reply.id,isAdmin)
                ));
            }

            repliesContainer.appendChild(replyBox);
        });

        /* REPLY FORM */
        const replyForm=document.createElement("form");
        replyForm.className="reply-form";

        const replyInput=document.createElement("textarea");
        replyInput.placeholder=currentLanguage()==="nl"
            ?"SCHRIJF EEN REACTIE..."
            :"WRITE A REPLY...";
        replyInput.maxLength=1000;
        replyInput.required=true;

        const replyButton=document.createElement("button");
        replyButton.type="submit";
        replyButton.className="post-button";
        replyButton.textContent=currentLanguage()==="nl"?"REAGEER":"REPLY";

        replyForm.append(replyInput,replyButton);

        replyForm.addEventListener("submit",async function(event){
            event.preventDefault();

            const username=usernameInput.value.trim();
            const content=replyInput.value.trim();

            if(!username){
                alert(currentLanguage()==="nl"
                    ?"KIES EERST JE GEBRUIKERSNAAM."
                    :"CHOOSE YOUR USERNAME FIRST.");
                usernameInput.focus();
                return;
            }

            if(!content)return;

            replyButton.disabled=true;

            try{
                const {error}=await db.from("forum_replies").insert({
                    post_id:post.id,
                    user_id:currentUserId,
                    username:username,
                    content:content
                });

                if(error)throw error;

                replyInput.value="";
                await loadMessages();

            }catch(error){
                showError(error);
            }finally{
                replyButton.disabled=false;
            }
        });

        repliesContainer.appendChild(replyForm);
        box.appendChild(repliesContainer);
        messagesContainer.appendChild(box);
    });
}

/* CREATE POST */
form.addEventListener("submit",async function(event){
    event.preventDefault();

    if(!currentUserId){
        alert("THE CHANNEL IS STILL CONNECTING. TRY AGAIN IN A MOMENT.");
        return;
    }

    const username=usernameInput.value.trim();
    const content=messageInput.value.trim();
    const file=mediaInput.files[0];

    if(!username||!content)return;

    if(file){
        if(!isSupportedMedia(file)){
            alert("PLEASE CHOOSE A JPG, PNG, GIF, WEBP, AVIF, MP4, WEBM OR MOV FILE.");
            return;
        }
        if(file.size>MAX_FILE_SIZE){
            alert("THIS FILE IS TOO LARGE. MAXIMUM SIZE IS 20 MB.");
            return;
        }
    }

    localStorage.setItem(USERNAME_KEY,username);

    const button=form.querySelector(".post-button");
    button.disabled=true;

    let uploadedPath=null;

    try{
        if(file){
            uploadStatus.style.display="block";
            uploadStatus.textContent="UPLOADING FILE...";

            const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
            const uniqueName=Date.now()+"-"+
                Math.random().toString(36).slice(2)+"-"+safeName;

            uploadedPath=currentUserId+"/"+uniqueName;

            const {error:uploadError}=await db.storage
                .from(MEDIA_BUCKET)
                .upload(uploadedPath,file,{
                    cacheControl:"3600",
                    upsert:false,
                    contentType:file.type
                });

            if(uploadError)throw uploadError;
        }

        uploadStatus.style.display="block";
        uploadStatus.textContent="POSTING MESSAGE...";

        const postData={
            user_id:currentUserId,
            username:username,
            content:content
        };

        if(uploadedPath){
            postData.media_path=uploadedPath;
            postData.media_type=file.type;
        }

        const {error:postError}=await db
            .from("forum_posts")
            .insert(postData);

        if(postError)throw postError;

        messageInput.value="";
        mediaInput.value="";
        clearPreview();

        await loadMessages();

    }catch(error){
        console.error("POST MESSAGE ERROR:",error);

        if(uploadedPath){
            const {error:cleanupError}=await db.storage
                .from(MEDIA_BUCKET)
                .remove([uploadedPath]);

            if(cleanupError)console.error("MEDIA CLEANUP ERROR:",cleanupError);
        }

        alert("YOUR MESSAGE COULD NOT BE POSTED. CHECK THE BROWSER CONSOLE.");

    }finally{
        button.disabled=false;
        uploadStatus.style.display="none";
    }
});

/* DELETE POST */
async function deleteMessage(id,asAdmin=false){
    if(!confirm("WEET JE ZEKER DAT JE DIT BERICHT WILT VERWIJDEREN?"))return;

    try{
        if(asAdmin){
            await callAdmin("delete-post",{id});
            await loadMessages();
            return;
        }
        const {data:post,error:fetchError}=await db
            .from("forum_posts")
            .select("media_path")
            .eq("id",id)
            .single();

        if(fetchError)throw fetchError;

        if(post.media_path){
            const {error:mediaError}=await db.storage
                .from(MEDIA_BUCKET)
                .remove([post.media_path]);

            if(mediaError)throw mediaError;
        }

        const {error}=await db
            .from("forum_posts")
            .delete()
            .eq("id",id);

        if(error)throw error;
        await loadMessages();

    }catch(error){
        console.error("DELETE MESSAGE ERROR:",error);
        alert(`THE MESSAGE COULD NOT BE DELETED: ${error?.message||"UNKNOWN ERROR"}`);
    }
}

/* DELETE REPLY */
async function deleteReply(id,asAdmin=false){
    if(!confirm("WEET JE ZEKER DAT JE DEZE REACTIE WILT VERWIJDEREN?"))return;

    try{
        if(asAdmin){
            await callAdmin("delete-reply",{id});
            await loadMessages();
            return;
        }
        const {error}=await db
            .from("forum_replies")
            .delete()
            .eq("id",id);

        if(error)throw error;
        await loadMessages();

    }catch(error){
        console.error("DELETE REPLY ERROR:",error);
        alert(`THE REPLY COULD NOT BE DELETED: ${error?.message||"UNKNOWN ERROR"}`);
    }
}

startForum();
