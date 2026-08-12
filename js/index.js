//1 chatch the inputs 
var studentName= document.getElementById("studentName");
var studentPhone= document.getElementById("studentPhone");
var perentPhone= document.getElementById("perentPhone");
var studentClass= document.getElementById("class");
var studentNotes= document.getElementById("Notes");
var searchInput= document.getElementById("search");

//3 create arry empty then add the object 
 var listStudent = [];
  
 if(localStorage.getItem("dataofstudent")!==null){

listStudent= JSON.parse(localStorage.getItem("dataofstudent"));
 displayStudent()
 };

// 2 fuction addstudent
 function addStudent(){
   var  infoStudent={
studentName:   studentName.value,
studentPhone: studentPhone.value,
perentPhone:   perentPhone.value,
studentClass: studentClass.value,
studentNotes: studentNotes.value,
}
listStudent.push(infoStudent);
console.log(listStudent);
// save the data of local storage
localStorage.setItem("dataofstudent",JSON.stringify(listStudent) );
 clearForm();
  displayStudent()
  };



  //4 clear form after add student
  function clearForm() {
  studentName.value="";
  studentPhone.value="";
  perentPhone.value="";
  studentClass.value="";
  studentNotes.value="";
  }
  ;


  // display table 
  function displayStudent(){
      // `` دي بالظبط نفس ""بس الي بتختلف اني كل سطر مش لزم يكون علي نفس الصف   
    var box = ``;
    for(var i=0;i<listStudent.length;i++){

    box+=`   
    <tr>
      <th scope="row">    ${ i + 1 }    </th>
      <td>${listStudent[i].studentName}  </td>
      <td> ${listStudent[i].studentPhone}  </td>
      <td>${listStudent[i].perentPhone}  </td>
      <td>${listStudent[i].studentClass} </td>
      <td>${listStudent[i].studentNotes} </td>
      <td>    <button onclick=" deleteStudent(${i})"  class=" btn btn-danger" >
            <i class="fa-solid fa-trash-can"></i>  حذف   
            </button></td>
      <td>    <button class="btn btn-info" >
              <i class="fa-solid fa-pen"></i> تعديل 
            </button></td></td>
    </tr>
 
    `
    }

    document.getElementById('table-row').innerHTML= box;
   
  };


  //delet function 

  function deleteStudent(delet)
{
listStudent.splice(delet,1);
localStorage.setItem("dataofstudent",JSON.stringify(listStudent) );
displayStudent()


};

//search of student 

function search(name){
  var box = ``;
  var name = searchInput.value;

for(i=0;i<listStudent.length;i++){
  

  if(listStudent[i].studentName.includes(name))
  {
     
 box+=`   
    <tr>
      <th scope="row">    ${ i + 1 }    </th>
      <td>${listStudent[i].studentName}  </td>
      <td> ${listStudent[i].studentPhone}  </td>
      <td>${listStudent[i].perentPhone}  </td>
      <td>${listStudent[i].studentClass} </td>
      <td>${listStudent[i].studentNotes} </td>
      <td>    <button onclick=" deleteStudent(${i})"  class=" btn btn-danger" >
            <i class="fa-solid fa-trash-can"></i>  حذف   
            </button></td>
      <td>    <button class="btn btn-info" >
              <i class="fa-solid fa-pen"></i> تعديل 
            </button></td></td>
    </tr>
 
    `
     
  }

  
}
  document.getElementById('table-row').innerHTML= box;
 

}
 

 

 










 
