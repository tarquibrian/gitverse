'use strict';

const {readFileSync,writeFileSync,mkdirSync}=require('node:fs');
const {join}=require('node:path');

// Pila independiente. Reutiliza el empaquetado del motor, CORS y los límites de la API.
const plantilla=structuredClone(require('./infraestructura.cjs'));
plantilla.Description='GitVerse - invitaciones y respuestas del piloto';
plantilla.Metadata={AWSToolsMetrics:{AWSAgentToolkit:'aws-cloudformation@3'}};
const r=plantilla.Resources;
r.Invitaciones={Type:'AWS::DynamoDB::Table',Properties:{
  BillingMode:'PAY_PER_REQUEST',
  AttributeDefinitions:[{AttributeName:'clave',AttributeType:'S'}],
  KeySchema:[{AttributeName:'clave',KeyType:'HASH'}],
  TimeToLiveSpecification:{AttributeName:'vence',Enabled:true},
  SSESpecification:{SSEEnabled:true}
}};
r.Rol.Properties.Policies=[{
  PolicyName:'ResponderInvitacion',
  PolicyDocument:{Version:'2012-10-17',Statement:[{
    Effect:'Allow',Action:['dynamodb:GetItem','dynamodb:UpdateItem'],
    Resource:{'Fn::GetAtt':['Invitaciones','Arn']}
  }]}
}];
const fn=r.Validar.Properties;
fn.Timeout=6;
fn.Environment={Variables:{TABLA:{Ref:'Invitaciones'}}};
// El verificador anterior queda accesible solo dentro del proceso.
fn.Code.ZipFile+='\nconst servicio=(()=>{\nconst module={exports:{}};\n'+
  readFileSync(join(__dirname,'piloto.cjs'),'utf8')+'\nreturn module.exports;})();\n'+
  'const tabla=servicio.dynamo(process.env.TABLA,require("@aws-sdk/client-dynamodb"));\n'+
  'exports.handler=servicio.crearPiloto(tabla,exports.handler);\n';
r.Api.Properties.Name='gitverse-piloto';
r.Partidas.Properties.RouteKey='POST /piloto';
r.Permiso.Properties.SourceArn['Fn::Sub']=r.Permiso.Properties.SourceArn['Fn::Sub'].replace('/partidas','/piloto');
plantilla.Outputs={
  URL:{Value:{'Fn::Sub':'${Api.ApiEndpoint}/v1/piloto'}},
  Tabla:{Value:{Ref:'Invitaciones'}}
};

if(require.main===module){
  const dist=join(__dirname,'../dist');
  mkdirSync(dist,{recursive:true});
  writeFileSync(join(dist,'gitverse-piloto.json'),JSON.stringify(plantilla,null,2)+'\n');
}
module.exports=plantilla;
