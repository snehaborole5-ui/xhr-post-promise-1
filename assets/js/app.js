const postform = document.getElementById('postform')
const titlecontrol = document.getElementById('title')
const bodycontrol = document.getElementById('body')
const userIdcontrol = document.getElementById('userId')
const addpostbtn = document.getElementById('addpostbtn')
const updatepostbtn = document.getElementById('updatepostbtn')
const postcontainer = document.getElementById('postcontainer')
const spinner = document.getElementById('spinner')
const cl = console.log

let postArr=[]


let base_url = 'https://promise-crud-sneha-b21-default-rtdb.asia-southeast1.firebasedatabase.app/'
let POST_URL = `${base_url}/posts.json`


function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    });
}


function initTooltips() {
    $('[data-toggle="tooltip"]').tooltip({
        boundary: 'window',
        trigger: 'hover'
    });
}

function makeapicall(methodName, api_url, body = null) {
    spinner.style.display = 'flex';
    return new Promise((resolve, reject) => {
        let xhr = new XMLHttpRequest()

        xhr.open(methodName, api_url, true)
        xhr.send(body ? JSON.stringify(body) : null)

        xhr.onload = function() {
            if (xhr.status === 404) {
                resolve(null);
            } else if(xhr.status >= 200 && xhr.status <= 299) {
                let res = JSON.parse(xhr.response) 
                resolve(res)
            } else {
                reject(xhr)
            }
        }
        xhr.onerror = function() {
            reject(xhr)
            spinner.style.display = 'none';
        }
    })
}

function fetchapi() {
    makeapicall('GET', POST_URL)
    .then(data => {
        if (!data) {
            postcontainer.innerHTML = `<div class="col-12 text-center text-muted"><h5>No posts found! Please add a new post.</h5></div>`;
            return;
        }
        
        postArr = []; 
        for(const key in data) {
            data[key].id = key
            postArr.unshift(data[key])
        }
        createpostarr(postArr)
    })
    .catch(err => {
        cl(err)
    })
    .finally(() => {
        spinner.style.display = 'none';
    })
}
fetchapi()

function createpostarr(arr) {
    let result = ''
    arr.forEach(p => {
        result += 
        `<div class="col-md-6 mb-3" id="${p.id}">
                <div class="card h-100 shadow-sm custom-card">
                    <div class="card-header bg-dark text-white text-truncate" data-toggle="tooltip" data-placement="top" title="${p.title}">
                        <h5 class="m-0 py-1">${p.title}</h5>
                    </div>
                    <div class="card-body bg-white text-muted">
                        <p class="m-0">${p.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between align-items-center bg-white border-0 py-3">
                        <button class="btn btn-sm btn-warning px-3" onclick="onedit('${p.id}')">Edit</button>
                        <button class="btn btn-sm btn-danger px-3" onclick="onremove('${p.id}')">Remove</button>
                    </div>
                </div>
            </div>`
    })
    postcontainer.innerHTML = result
    initTooltips(); 
}

function onsubmit(eve) {
    eve.preventDefault()
    let new_obj = {
        title: titlecontrol.value,
        body: bodycontrol.value,
        userId: userIdcontrol.value
    }
    makeapicall('POST', POST_URL, new_obj)
    .then(res => {
        if (postArr.length === 0) {
            postcontainer.innerHTML = '';
        }
        new_obj.id = res.name
        postArr.push(new_obj)
        createsinglecard(new_obj)
        postform.reset()
        snackbar(`The Post with ${res.name} is Added Successfully`, 'success')
    })
    .catch(err => {
        snackbar("Failed to add post!", "error")
    })
    .finally(() => {
        spinner.style.display = 'none';
    })
}

function createsinglecard(obj) {
    let col = document.createElement('div')
    col.className = ('col-md-6 mb-3')
    col.id = obj.id  
    col.innerHTML = `
    <div class="card h-100 shadow-sm custom-card">
                    <div class="card-header bg-dark text-white text-truncate" data-toggle="tooltip" data-placement="top" title="${obj.title}">
                        <h5 class="m-0 py-1">${obj.title}</h5>
                    </div>
                    <div class="card-body bg-white text-muted">
                        <p class="m-0">${obj.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between align-items-center bg-white border-0 py-3">
                        <button class="btn btn-sm btn-warning px-3" onclick="onedit('${obj.id}')">Edit</button>
                        <button class="btn btn-sm btn-danger px-3" onclick="onremove('${obj.id}')">Remove</button>
                    </div>
                </div>`
    postcontainer.prepend(col)
    initTooltips(); 
}

function onremove(id) {
    let remove_id = id
    let remove_url = `${base_url}/posts/${remove_id}.json`
    Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
    }).then((result) => {
        if(result.isConfirmed) {
            makeapicall('DELETE', remove_url)
            .then(res => {
                let card = document.getElementById(remove_id)
                if(card) {
                    card.remove()
                }
                postArr = postArr.filter(p => p.id !== remove_id);
                if (postArr.length === 0) {
                    postcontainer.innerHTML = `<div class="col-12 text-center text-muted"><h5>No posts found! Please add a new post.</h5></div>`;
                }
                snackbar(`The Post With ${remove_id} is Deleted Successfully`, 'success')
            })
            .catch(err => {
                snackbar("Error deleting card", "error")
            })
            .finally(() => {
                spinner.style.display = 'none';
            })
        }
    })
}

function onedit(id) {
    let edit_id = id
    localStorage.setItem('edit_id', edit_id)
    let edit_url = `${base_url}/posts/${edit_id}.json`
    makeapicall('GET', edit_url)
    .then(res => {
        titlecontrol.value = res.title
        bodycontrol.value = res.body
        userIdcontrol.value = res.userId

        addpostbtn.classList.add('d-none')
        updatepostbtn.classList.remove('d-none')
    })
    .catch(err => {
        snackbar(err)
    })
    .finally(() => {
        spinner.style.display = 'none';
    })
}
function onupdate() {
    let update_id = localStorage.getItem('edit_id')
    let update_url = `${base_url}/posts/${update_id}.json`
    let update_obj = {
        title: titlecontrol.value,
        body: bodycontrol.value,
        userId: userIdcontrol.value,
        id: update_id
    }
    makeapicall('PATCH', update_url, update_obj)
    .then(res => {
        let card = document.getElementById(update_id)
        if(card) {
            
            card.querySelector('.card-header h5').innerHTML = update_obj.title
            card.querySelector('.card-body p').innerHTML = update_obj.body
            
        
            card.querySelector('.card-header').setAttribute('data-original-title', update_obj.title)
            card.querySelector('.card-header').setAttribute('title', update_obj.title)
            
            
            card.querySelector('.card').classList.add('card-highlight')
            setTimeout(() => {
                let activeCard = document.getElementById(update_id);
                if(activeCard) {
                    activeCard.querySelector('.card').classList.remove('card-highlight')
                }
            }, 2000)
        }
        
        postform.reset()
        snackbar(`The Post With ${update_id} is Updated Successfully`, 'success')
        
        addpostbtn.classList.remove('d-none')
        updatepostbtn.classList.add('d-none')
        
        initTooltips(); 
    })
    .catch(err => {
        snackbar(err)
    })
    .finally(() => {
        spinner.style.display = 'none';
    })
}

postform.addEventListener('submit', onsubmit)
updatepostbtn.addEventListener('click', onupdate)

$(document).ready(function() {
    initTooltips();
});