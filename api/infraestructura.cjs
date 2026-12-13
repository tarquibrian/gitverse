'use strict';

const {readFileSync, writeFileSync, mkdirSync} = require('node:fs');
const {join} = require('node:path');

// CloudFormation entrega un único index.js. Encapsulamos cada módulo CommonJS
// sin duplicar las reglas del simulador ni necesitar un gestor de paquetes.
function codigoLambda() {
  const archivos = ['../docs/arte/umbral-git.js','../docs/arte/partida.js','../docs/arte/verificacion.js','./validar.cjs'];
  const modulos = archivos.map(archivo => {
    const codigo = readFileSync(join(__dirname, archivo), 'utf8');
    return 'modulos[' + JSON.stringify(archivo) + '] = (() => {\n' +
      'const module = {exports:{}}; const exports = module.exports;\n' +
      'const require = ruta => modulos[ruta];\n' + codigo + '\nreturn module.exports;\n})();\n';
  });
  modulos.splice(1, 0, 'modulos["./umbral-git.js"] = modulos["../docs/arte/umbral-git.js"];\n');
  return '"use strict";\nconst modulos = {};\n' + modulos.join('') + 'exports.handler = modulos["./validar.cjs"].handler;\n';
}

const ref = Ref => ({Ref});
const arn = nombre => ({'Fn::GetAtt':[nombre,'Arn']});
const sub = texto => ({'Fn::Sub':texto});
const plantilla = {
  AWSTemplateFormatVersion:'2010-09-09',
  Description:'GitVerse - verificacion de partidas sin almacenamiento',
  Resources:{
    Rol:{Type:'AWS::IAM::Role', Properties:{
      AssumeRolePolicyDocument:{
        Version:'2012-10-17',
        Statement:[{Effect:'Allow',Principal:{Service:'lambda.amazonaws.com'},Action:'sts:AssumeRole'}]
      }
    }},
    Validar:{Type:'AWS::Lambda::Function', Properties:{
      Code:{ZipFile:codigoLambda()}, Runtime:'nodejs24.x', Handler:'index.handler',
      MemorySize:128, Timeout:3, Role:arn('Rol')
    }},
    Api:{Type:'AWS::ApiGatewayV2::Api', Properties:{
      Name:'gitverse-partidas', ProtocolType:'HTTP',
      CorsConfiguration:{
        AllowOrigins:['https://gitverse.amplify.app'], AllowMethods:['POST'],
        AllowHeaders:['content-type'], MaxAge:600
      }
    }},
    Integracion:{Type:'AWS::ApiGatewayV2::Integration', Properties:{
      ApiId:ref('Api'), IntegrationType:'AWS_PROXY', PayloadFormatVersion:'2.0',
      IntegrationUri:sub('arn:${AWS::Partition}:apigateway:${AWS::Region}:lambda:path/2015-03-31/functions/${Validar.Arn}/invocations')
    }},
    Permiso:{Type:'AWS::Lambda::Permission', Properties:{
      Action:'lambda:InvokeFunction', FunctionName:arn('Validar'), Principal:'apigateway.amazonaws.com',
      SourceArn:sub('arn:${AWS::Partition}:execute-api:${AWS::Region}:${AWS::AccountId}:${Api}/v1/POST/partidas')
    }},
    Partidas:{Type:'AWS::ApiGatewayV2::Route', Properties:{
      ApiId:ref('Api'), RouteKey:'POST /partidas', Target:sub('integrations/${Integracion}')
    }},
    Etapa:{Type:'AWS::ApiGatewayV2::Stage', DependsOn:['Partidas','Permiso'], Properties:{
      ApiId:ref('Api'), StageName:'v1', AutoDeploy:true,
      DefaultRouteSettings:{ThrottlingRateLimit:2, ThrottlingBurstLimit:5}
    }}
  },
  Outputs:{URL:{Value:sub('${Api.ApiEndpoint}/v1/partidas')}}
};

if (require.main === module) {
  const dist = join(__dirname, '../dist');
  mkdirSync(dist,{recursive:true});
  writeFileSync(join(dist,'gitverse-api.json'), JSON.stringify(plantilla,null,2) + '\n');
  console.log('dist/gitverse-api.json');
}
module.exports = plantilla;
