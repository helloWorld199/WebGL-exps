/*
Lecture 1 - Fundamentals fo WebGL
https://webglfundamentals.org/webgl/lessons/webgl-fundamentals.html

Vertex shader + Fragment shader constitutes a program-
Vertex shader: responsabile per calcolare la posizione dei vertici. Che vor dì? Capirò
    meglio piu' avanti penso, ma sostanzialmente penso che questo oggetto sarà responsabile
    di determinare la posizione di tutti i vertici degli oggetti che andremo a disegnare? fra questi vertici
    poi verranno disegnate rette, triangoli, punti...
Fragment shader: chiamato dopo il vertex shader, è responsabile per dare un colore ad
    ogni pixel.

"" 
Nearly all of the entire WebGL API is about setting up state for these pairs of functions to run. 
For each thing you want to draw you setup a bunch of state then execute a pair of functions
 by calling gl.drawArrays or gl.drawElements which executes your shaders on the GPU.
""

Ok bene gli shader pigliano i dati dall GPU. I dati vanno qiuindi inviati alla GPU.
Ci sono 4 modi.

1) Attributi e buffers:
    buffers: array binari inviati alla CPU. Ad esempio, potremmo buttare dentro un
    float buf[300] contente x,y,z di 300 punti;
    attributes: come tirare fuori le info dal buffer (estrapola dati dal buffer
    di 3 in 3 (punto per punto))

2) Uniforms: variabili globali che imposti prima dell'esecuzione degli shader
3) Textures: e.g. immagine (in ogni caso array/matrici di dati)
4) Varyings: modo per passare dati da vertex a shader... per cosa non lo so



*/

/*
##############
### INIT CODE - RUNS ONCE WHEN WEBPAGE LOADS
##############
*/

// This is basically boilerplate until ...
var canvas = document.querySelector("#c");

var gl = canvas.getContext("webgl");
if (!gl) {
    // no webgl for you!
    console.log("no webgl for u :(");
}

// CREA SHADERS
function createShader(gl, type, source) {
  var shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  var success = gl.getShaderParameter(shader, gl.COMPILE_STATUS);
  if (success) {
    return shader;
  }
 
  console.log(gl.getShaderInfoLog(shader));
  gl.deleteShader(shader);
}

var vertexShaderSource = document.querySelector("#vertex-shader-2d").text;
var fragmentShaderSource = document.querySelector("#fragment-shader-2d").text;
 
var vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
var fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);


// CREA PROGRAM = FRAGMENT SHADER + VERTEX SHADER
function createProgram(gl, vertexShader, fragmentShader) {
  var program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  var success = gl.getProgramParameter(program, gl.LINK_STATUS);
  if (success) {
    return program;
  }
 
  console.log(gl.getProgramInfoLog(program));
  gl.deleteProgram(program);
}
//... here.

// programma vertex shader + fragment shader
var program = createProgram(gl, vertexShader, fragmentShader);



// guarda nel vertex shader definito in index.html...
// --   attribute vec4 a_position;
// è la variabile che riceve le posizioni a manetta durante il rendering
// dal buffer delle posizioni.
// ci accediamo da JS così.
var positionAttributeLocation = gl.getAttribLocation(program, "a_position");

// vabbè definisci il buffer
var positionBuffer = gl.createBuffer();

gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);

console.log("canvas width: " + gl.canvas.width);
console.log("canvas height: " + gl.canvas.height);


// cento d points
let positions = [];
let n_triangles = 3;
for(let t = 0; t < n_triangles; t++)
{
    let x1 = Math.random()*gl.canvas.width;
    let y1 = Math.random()*gl.canvas.height;
    let x2 = Math.random()*gl.canvas.width;
    let y2 = Math.random()*gl.canvas.height;
    let x3 = Math.random()*gl.canvas.width;
    let y3 = Math.random()*gl.canvas.height;
    positions.push(x1); positions.push(y1);
    positions.push(x2); positions.push(y2); 
    positions.push(x3); positions.push(y3);  
}
    
/*
ebGL on the other hand needs strongly typed data so the part new Float32Array(positions) 
creates a new array of 32bit floating point numbers and copies the values from positions.
gl.bufferData then copies that data to the positionBuffer on the GPU. 
It's using the position buffer because we bound it to the ARRAY_BUFFER bind point above.
The last argument, gl.STATIC_DRAW is a hint to WebGL about how we'll use the data. 
WebGL can try to use that hint to optimize certain things. 
gl.STATIC_DRAW tells WebGL we are not likely to change this data much.
*/
//bufferData(target, srcData, usage)
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);


/*
#############
###### RENDERING
#############
*/

webglUtils.resizeCanvasToDisplaySize(gl.canvas); //resize to screen size

//This tells WebGL the -1 +1 clip space maps to 0 <-> gl.canvas.width for x and
//0 <-> gl.canvas.height for y.
gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);

// Clear the canvas
gl.clearColor(0, 0, 0, 0);
gl.clear(gl.COLOR_BUFFER_BIT);

// Tell it to use our program (pair of shaders)
gl.useProgram(program);


//take data from the buffer we setup above and supply it to the attribute in the shader. 

//First off we need to turn the attribute on
gl.enableVertexAttribArray(positionAttributeLocation);

console.log(gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_SIZE))

//Then we need to specify how to pull the data out

// Bind the position buffer.
gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
 
// Tell the attribute how to get data out of positionBuffer (ARRAY_BUFFER)
var size = 2;          // 2 components per iteration
var type = gl.FLOAT;   // the data is 32bit floats
var normalize = false; // don't normalize the data
var stride = 0;        // 0 = move forward size * sizeof(type) each iteration to get the next position
var offset = 0;        // start at the beginning of the buffer
gl.vertexAttribPointer(
    positionAttributeLocation, size, type, normalize, stride, offset)

/*
note that from the point of view of our GLSL vertex shader the a_position attribute is a vec4

    attribute vec4 a_position;

vec4 is a 4 float value. In JavaScript you could think of it something like a_position = {x: 0, y: 0, z: 0, w: 0}. 
Above we set size = 2. Attributes default 
to 0, 0, 0, 1 so this attribute will get its first 2 values (x and y) from our buffer. 
The z, and w will be the default 0 and 1 respectively.
*/

// RESOLUTION UNIFORM
var resolutionUniformLocation = gl.getUniformLocation(program, "u_resolution");
// set the resolution
gl.uniform2f(resolutionUniformLocation, gl.canvas.width, gl.canvas.height);
console.log(resolutionUniformLocation);

// COLOR UNIFORM
var colorUniformLocation = gl.getUniformLocation(program, "u_color");


gl.clearColor(0, 0, 0, 1);
gl.clear(gl.COLOR_BUFFER_BIT);

// draw 50 random rectangles in random colors
for (var ii = 0; ii < 30; ++ii) {
    // Setup a random rectangle
    // This will write to positionBuffer because
    // its the last thing we bound on the ARRAY_BUFFER
    // bind point
    setTriangle();

    // Set a random color.
    gl.uniform4f(colorUniformLocation, Math.random(), 0, Math.random(), 1);

    // Draw the rectangle.
    gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function setTriangle(){
    let x1 = Math.random()*gl.canvas.width;
    let y1 = Math.random()*gl.canvas.height/10;
    let x2 = Math.random()*gl.canvas.width;
    let y2 = Math.random()*gl.canvas.height;
    let x3 = Math.random()*gl.canvas.width/5;
    let y3 = Math.random()*gl.canvas.height;
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
     x1, y1,
     x2, y2,
     x3, y3]), gl.STATIC_DRAW);
}
/*
var primitiveType = gl.TRIANGLES;
var offset = 0;
// how many times to execute the vertex shader.
// here, buffer contains points like x1,y1,x2,y2...
// soo.. we call it positions.length/2, which is the number of vertices
var count = positions.length/2; 
gl.drawArrays(primitiveType, offset, count);
*/

canvas.toBlob((blob) => {
    const link = document.createElement("a");
    link.download = "soundcloud-cover.png";
    link.href = URL.createObjectURL(blob);
    link.click();

    URL.revokeObjectURL(link.href);
}, "image/png");