import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import { CfnAnalysis } from "aws-cdk-lib/aws-quicksight";

export class QsCdkStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    new CfnAnalysis(this, "PatientAnalysis", {
      analysisId: "patient-analysis-cdk",
      awsAccountId: this.account,
      name: "Patient Analysis (via CDK)",
      sourceEntity: {
        sourceTemplate: {
          dataSetReferences: [
            {
              dataSetPlaceholder: "testDataSet",
              dataSetArn: `arn:aws:quicksight:us-east-1:${this.account}:dataset/5ba3c8fd-3d8e-48a7-b4f2-6f709936e240`,
            },
          ],
          arn: `arn:aws:quicksight:us-east-1:${this.account}:template/my-template`,
        },
      },
      permissions: [
        {
          principal: `arn:aws:quicksight:us-east-1:${this.account}:group/default/Analysts`,
          actions: [
            "quicksight:DescribeAnalysis",
            "quicksight:UpdateAnalysis",
            "quicksight:DeleteAnalysis",
            "quicksight:QueryAnalysis",
            "quicksight:RestoreAnalysis",
            "quicksight:UpdateAnalysisPermissions",
            "quicksight:DescribeAnalysisPermissions",
          ],
        },
      ],
    });
  }
}
