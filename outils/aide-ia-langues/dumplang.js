var window=this; var out={en:{},es:{},pt:{}};
function add(c,o){for(var k in o){out[c][k]=o[k];}}
var LANGUE={ajouter:function(a,b){if(typeof a==="string")add(a,b);else add("en",a);},ajouterEs:function(o){add("es",o);},ajouterPt:function(o){add("pt",o);},code:"fr"};
window.LANGUE=LANGUE;
var files=arguments;
for(var i=0;i<files.length;i++){try{load(files[i]);}catch(e){print("ERR "+files[i]+" "+e);}}
print(JSON.stringify(out));
