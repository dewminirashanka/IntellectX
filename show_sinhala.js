const fs = require('fs');
const files = [
  'd:/university/03 year/sem 01/AD/viva/angular/viva/src/app/components/admin/admin.html',
  'd:/university/03 year/sem 01/AD/viva/angular/viva/src/app/components/landing/landing.html',
  'd:/university/03 year/sem 01/AD/viva/angular/viva/src/app/components/proposals-manager/proposals-manager.html',
  'd:/university/03 year/sem 01/AD/viva/springboot/viva (2)/viva/src/main/java/com/example/viva/config/WebMvcConfig.java',
  'd:/university/03 year/sem 01/AD/viva/springboot/viva (2)/viva/src/main/java/com/example/viva/controller/BarterController.java',
  'd:/university/03 year/sem 01/AD/viva/springboot/viva (2)/viva/src/main/java/com/example/viva/controller/KnowledgeController.java',
  'd:/university/03 year/sem 01/AD/viva/springboot/viva (2)/viva/src/main/java/com/example/viva/controller/MatchingController.java',
  'd:/university/03 year/sem 01/AD/viva/springboot/viva (2)/viva/src/main/java/com/example/viva/controller/WalletController.java',
  'd:/university/03 year/sem 01/AD/viva/springboot/viva (2)/viva/src/main/java/com/example/viva/dto/ProposalRequestDTO.java',
  'd:/university/03 year/sem 01/AD/viva/springboot/viva (2)/viva/src/main/java/com/example/viva/entity/BarterContract.java',
  'd:/university/03 year/sem 01/AD/viva/springboot/viva (2)/viva/src/main/java/com/example/viva/entity/BarterProposal.java',
  'd:/university/03 year/sem 01/AD/viva/springboot/viva (2)/viva/src/main/java/com/example/viva/entity/ContractMilestone.java',
  'd:/university/03 year/sem 01/AD/viva/springboot/viva (2)/viva/src/main/java/com/example/viva/entity/PeerReview.java',
  'd:/university/03 year/sem 01/AD/viva/springboot/viva (2)/viva/src/main/java/com/example/viva/entity/PostAnswer.java',
  'd:/university/03 year/sem 01/AD/viva/springboot/viva (2)/viva/src/main/java/com/example/viva/entity/Skill.java',
  'd:/university/03 year/sem 01/AD/viva/springboot/viva (2)/viva/src/main/java/com/example/viva/service/BarterService.java',
  'd:/university/03 year/sem 01/AD/viva/springboot/viva (2)/viva/src/main/java/com/example/viva/service/KnowledgeService.java',
  'd:/university/03 year/sem 01/AD/viva/springboot/viva (2)/viva/src/main/java/com/example/viva/service/MatchingAlgorithmService.java'
];

const SINHALA_REGEX = /[\u0D80-\u0DFF]/;

for (const file of files) {
  try {
    const lines = fs.readFileSync(file, 'utf-8').split('\n');
    console.log(`\n--- ${file} ---`);
    lines.forEach((line, i) => {
      if (SINHALA_REGEX.test(line)) {
        console.log(`${i+1}: ${line}`);
      }
    });
  } catch (e) {
    console.log(`Failed to read ${file}`);
  }
}
