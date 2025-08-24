import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import {
  CfnDataSource,
  CfnDataSet,
  CfnAnalysis,
  CfnTheme,
  CfnTemplate,
} from "aws-cdk-lib/aws-quicksight";
const awsRegion = "us-east-1";

export class QsCdkStack extends cdk.Stack {
     constructor(scope: Construct, id: string, props?: cdk.StackProps) {
          super(scope, id, props);

          const accountId = this.account;
          const region = this.region;

          const quicksightGroup =
               `arn:aws:quicksight:${region}:${accountId}:group/default/Analysts`;

     // 1. Create Data Source (Postgres)
          const dataSource = new CfnDataSource(this, "PostgresDataSource", {
               awsAccountId: accountId,
               dataSourceId: "patient-postgres-ds",
               name: "Patient Postgres DataSource",
               type: "POSTGRESQL",
               dataSourceParameters: {
                    postgreSqlParameters: {
                         host: "aws-0-ap-south-1.pooler.supabase.com",
                         port: 5432,
                         database: "postgres",
                    },
               },
               sslProperties: {
                    disableSsl: true,
               },
               credentials: {
                    credentialPair: {
                         username: "postgres.shxfcjfnvpaztyqxmria", 
                         password: "80964521882002",
                    },
               },
               permissions: [
                    {
                         principal: quicksightGroup,
                         actions: [
                              "quicksight:DescribeDataSource",
                              "quicksight:DescribeDataSourcePermissions",
                              "quicksight:UpdateDataSource",
                              "quicksight:UpdateDataSourcePermissions",
                              "quicksight:DeleteDataSource",
                              "quicksight:PassDataSource",
                         ],
                    },
               ],
          });

     // 2. Create Data Set (SQL Query from Postgres)
          const dataSet = new CfnDataSet(this, "PatientDataSet", {
               awsAccountId: accountId,
               dataSetId: "patient-dataset",
               name: "Patient DataSet",
               importMode: "DIRECT_QUERY",
               physicalTableMap: {
                    patientTable: {
                         relationalTable: {
                              dataSourceArn: dataSource.attrArn,
                              schema: "public",
                              name: "medical_records",
                              inputColumns: [
                                   { 
                                        name: "patient_id",
                                        type: "STRING"
                                   },
                                   {
                                        name: "patient_name",
                                        type: "STRING"
                                   },
                                   {
                                        name: "doctor_name",
                                        type: "STRING"
                                   },
                                   {
                                        name: "diagnosis",
                                        type: "STRING"
                                   },
                                   {
                                        name: "visit_date",
                                        type: "DATETIME"
                                   },
                              ],
                         },
                    },
               },
               permissions: [
               {
                    principal: quicksightGroup,
                    actions: [
                         "quicksight:DescribeDataSet",
        "quicksight:DescribeDataSetPermissions",
        "quicksight:PassDataSet",
        "quicksight:DescribeIngestion",
        "quicksight:ListIngestions",
        "quicksight:UpdateDataSet",
        "quicksight:DeleteDataSet",
        "quicksight:CreateIngestion",
        "quicksight:CancelIngestion",
        "quicksight:UpdateDataSetPermissions"
                    ],
               },
               ],
          });

     // 3. Create a Custom Theme (optional)
          const theme = new CfnTheme(this, "PatientTheme", {
               awsAccountId: accountId,
               themeId: "patient-theme",
               name: "Patient Theme",
               baseThemeId: "CLASSIC",
               configuration: {
                    dataColorPalette: {
                         colors: ["#1F77B4", "#F5780A", "#2CA02C", "#D62728",
                              "#9467BD", "#8C564B", "#E377C2", "#7F7F7F",],
                         emptyFillColor: "#E0E0E0",
                    },
                    typography: {
                         fontFamilies: [
                              {
                                   fontFamily: "sans-serif",
                              },
                         ],
                    },
               },
               permissions: [
                    {
                         principal: quicksightGroup,
                         actions: [
                              "quicksight:DescribeTheme",
                              "quicksight:ListThemeVersions",
                              "quicksight:DescribeThemeAlias",
                              "quicksight:ListThemeAliases",
                         ],
                    },
               ],
          });
          // const template = new CfnTemplate(this, "PatientTemplate", {
          //      awsAccountId: accountId,
          //      templateId: "patient-template",
          //      name: "Patient Template",
          //      permissions: [
          //           {
          //                principal: quicksightGroup,
          //                actions: [
          //                     "quicksight:DescribeTemplate",
          //                     "quicksight:UpdateTemplate",
          //                     "quicksight:DeleteTemplate",
          //                     "quicksight:DescribeTemplatePermissions",
          //                     "quicksight:UpdateTemplatePermissions"
          //                ],
          //           },
          //      ],
          //      definition: {
          //           "DataSetIdentifierDeclarations": [
          //                {
          //                     Identifier: "MyDataSetPlaceholder",
          //                     DataSetArn: dataSet.attrArn
          //                }
          //           ],
          //      }
          // });

     // 5. Create Analysis from Template + Theme
          // new CfnAnalysis(this, "PatientAnalysis", {
          //      analysisId: "patient-analysis-cdk",
          //      awsAccountId: accountId,
          //      name: "Patient Analysis (via CDK)",
          //      themeArn: theme.attrArn,
          //      sourceEntity: {
          //           sourceTemplate: {
          //                arn: template.attrArn,
          //                dataSetReferences: [
          //                     {
          //                     dataSetPlaceholder: "MyDataSetPlaceholder",
          //                     dataSetArn: dataSet.attrArn,
          //                     },
          //                ],
          //           },
          //      },
          //      permissions: [
          //           {
          //                principal: quicksightGroup,
          //                actions: [
          //                     "quicksight:DescribeAnalysis",
          //                     "quicksight:UpdateAnalysis",
          //                     "quicksight:DeleteAnalysis",
          //                     "quicksight:QueryAnalysis",
          //                     "quicksight:RestoreAnalysis",
          //                ],
          //           },
          //      ],
          // });
          // new CfnAnalysis(this, "PatientAnalysis", {
          //      awsAccountId: "797098543009",
          //      analysisId: "PatientAnalysis",
          //      name: "Patient Analysis",
          //      sourceEntity: {
          //           sourceTemplate: undefined, // we are not using a template
          //           sourceAnalysis: undefined, // not using another analysis
          //           sourceEntityArn: undefined, // not referencing anything
          //           dataSetReferences: [
          //                {
          //                     DataSetPlaceholder: "PatientDataSetPlaceholder",
          //                     DataSetArn: dataSet.attrArn,
          //                },
          //           ],
          //      },
          //      permissions: [
          //      {
          //           principal: "arn:aws:quicksight:us-east-1:797098543009:group/default/Analysts",
          //           actions: [
          //           "quicksight:DescribeAnalysis",
          //           "quicksight:UpdateAnalysis",
          //           "quicksight:DeleteAnalysis",
          //           "quicksight:DescribeAnalysisPermissions",
          //           "quicksight:UpdateAnalysisPermissions",
          //           ],
          //      },
          //      ],
          // });
     }
}
