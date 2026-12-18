/// <reference path="./graphy-plugin.d.ts" />
// @ts-check
/*
 * MONAI Bundle を外部の計算機（Google Colab の GPU など）で動かす GRAPHY-Next の公式プラグイン（H59・H61・H64・H65）。
 * 設計: GRAPHY-Next の fw/remote-compute-design.md §16〜§18。
 *
 * 流れ（「実行」1 回・同意 1 回）:
 *   1. 一覧から Bundle を選ぶ（表示中のシリーズのモダリティに合わないものは選べない）。一覧に無いものは名前を入れる
 *   2. 「実行」→ 本体が匿名化した npz を送る。計算機の上で Bundle の metadata.json
 *      （network_data_format: 入力のモダリティ・チャネル数、出力のラベル名）を読み、使えるかを判定する。
 *      合わなければ推論せずに止まる（モデルの説明と止めた理由は返る）
 *   3. 使えれば monai.bundle の推論を走らせ、ラベルの volume を返す
 *   4. 下見の画像を見せ、選んだラベルを DICOM SEG（H22）で保存する
 *
 * 計算機の上のコード（PY）は、同意画面に全文が出る。Bundle の名前と上書きの設定だけが差し込まれる。
 */

// 一覧は Model Zoo（Project-MONAI/model-zoo の models/model_info.json と各 Bundle の configs/）から
// scripts/gen-catalog.mjs が生成する。手で書き換えない。プラグインの画面は ui.js しか配られないので、ここに埋め込む。
// <catalog:begin>
export const ZOO = {"fetched":"2026-10-21","source":"https://github.com/Project-MONAI/model-zoo (dev) models/model_info.json","entries":[{"name":"brain_image_synthesis_latent_diffusion_model","versions":["1.0.3","1.0.2","1.0.1"],"version":"1.0.4","ndf":{"inputs":{"image":{"type":"tabular","format":"nii","num_channels":1,"channel_def":{"0":"Gender","1":"Age","2":"Ventricular volume","3":"Brain volume"}}},"outputs":{"pred":{"type":"image","format":"image","channel_def":{"0":"T1w"}}}},"displayable":null,"loadKeys":[]},{"name":"brats_mri_axial_slices_generative_diffusion","versions":["1.1.4","1.1.3","1.1.2","1.1.1","1.1.0","1.0.10","1.0.9","1.0.8","1.0.7","1.0.6","1.0.5","1.0.4","1.0.3","1.0.2","1.0.1","1.0.0"],"version":"1.1.5","ndf":{"inputs":{"latent":{"type":"noise","format":"image","num_channels":1}},"outputs":{"pred":{"type":"feature","format":"image","channel_def":{"0":"image"}}}},"displayable":null,"loadKeys":[]},{"name":"brats_mri_generative_diffusion","versions":["1.1.4","1.1.3","1.1.2","1.1.1","1.1.0","1.0.9","1.0.8","1.0.7","1.0.6","1.0.5","1.0.4","1.0.3","1.0.2","1.0.1","1.0.0"],"version":"1.1.5","ndf":{"inputs":{"latent":{"type":"noise","format":"image","num_channels":8},"condition":{"type":"timesteps","format":"timesteps","num_channels":1}},"outputs":{"pred":{"type":"feature","format":"image","channel_def":{"0":"image"}}}},"displayable":null,"loadKeys":[]},{"name":"brats_mri_segmentation","versions":["0.5.4","0.5.3","0.5.2","0.5.1","0.5.0","0.4.9","0.4.8","0.4.7","0.4.6","0.4.5","0.4.4","0.4.3","0.4.2","0.4.1","0.4.0","0.3.9","0.3.8","0.3.7","0.3.6","0.3.5","0.3.4","0.3.3","0.3.2","0.3.1","0.3.0","0.2.1","0.2.0","0.1.1","0.1.0"],"version":"0.5.4","ndf":{"inputs":{"image":{"type":"image","format":"magnitude","modality":"MR","num_channels":4,"channel_def":{"0":"T1c","1":"T1","2":"T2","3":"FLAIR"}}},"outputs":{"pred":{"type":"image","format":"segmentation","channel_def":{"0":"Tumor core","1":"Whole tumor","2":"Enhancing tumor"}}}},"displayable":null,"loadKeys":["image"]},{"name":"breast_density_classification","versions":["0.1.8","0.1.7","0.1.6","0.1.5","0.1.2","0.1.1","0.1.0"],"version":"0.1.9","ndf":{"inputs":{"image":{"type":"image","format":"magnitude","modality":"Mammogram","num_channels":3,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"image","format":"labels","channel_def":{"0":"A","1":"B","2":"C","3":"D"}}}},"displayable":null,"loadKeys":["image"]},{"name":"classification_template","versions":["0.0.4","0.0.3","0.0.2","0.0.1"],"version":"0.0.4","ndf":{"inputs":{"image":{"type":"image","format":"magnitude","modality":"none","num_channels":1,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"probabilities","format":"classes","channel_def":{"0":"background","1":"circle","2":"triangle","3":"rectangle"}}}},"displayable":null,"loadKeys":[]},{"name":"cxr_image_synthesis_latent_diffusion_model","versions":["1.0.2","1.0.1"],"version":"1.0.3","ndf":{"inputs":{"latent_representation":{"type":"image","format":"magnitude","modality":"CXR","num_channels":3},"timesteps":{"type":"vector","format":"magnitude","num_channels":1},"context":{"type":"vector","format":"magnitude","num_channels":1024}},"outputs":{"pred":{"type":"image","format":"magnitude","channel_def":{"0":"X-ray"}}}},"displayable":null,"loadKeys":[]},{"name":"endoscopic_inbody_classification","versions":["0.5.1","0.5.0","0.4.9","0.4.8","0.4.7","0.4.6","0.4.5","0.4.4","0.4.3","0.4.2","0.4.1","0.4.0","0.3.9","0.3.8","0.3.7","0.3.6","0.3.5","0.3.4","0.3.3","0.3.2","0.3.1","0.3.0","0.2.2","0.2.1","0.2.0"],"version":"0.5.1","ndf":{"inputs":{"image":{"type":"magnitude","format":"RGB","modality":"regular","num_channels":3,"channel_def":{"0":"R","1":"G","2":"B"}}},"outputs":{"pred":{"type":"probabilities","format":"classes","channel_def":{"0":"in body","1":"out body"}}}},"displayable":null,"loadKeys":["image"]},{"name":"endoscopic_tool_segmentation","versions":["0.6.2","0.6.1","0.6.0","0.5.9","0.5.8","0.5.7","0.5.6","0.5.5","0.5.4","0.5.3","0.5.2","0.5.1","0.5.0","0.4.9","0.4.8","0.4.7","0.4.6","0.4.5","0.4.4","0.4.3","0.4.2","0.4.1","0.4.0","0.3.2","0.3.1","0.3.0","0.2.1","0.2.0"],"version":"0.6.2","ndf":{"inputs":{"image":{"type":"magnitude","format":"RGB","modality":"regular","num_channels":3,"channel_def":{"0":"R","1":"G","2":"B"}}},"outputs":{"pred":{"type":"image","format":"segmentation","channel_def":{"0":"background","1":"tools"}}}},"displayable":null,"loadKeys":["image"]},{"name":"lung_nodule_ct_detection","versions":["0.6.10","0.6.9","0.6.8","0.6.7","0.6.6","0.6.5","0.6.4","0.6.3","0.6.2","0.6.1","0.6.0","0.5.9","0.5.8","0.5.7","0.5.6","0.5.5","0.5.4","0.5.3","0.5.2","0.5.1","0.5.0","0.4.5","0.4.4","0.4.3","0.4.2","0.4.1","0.4.0","0.3.0","0.2.0","0.1.1","0.1.0"],"version":"0.6.11","ndf":{"inputs":{"image":{"type":"image","format":"magnitude","modality":"CT","num_channels":1,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"object","format":"dict"}}},"displayable":null,"loadKeys":["image"]},{"name":"maisi_ct_generative","versions":["1.0.2","1.0.1","1.0.0","0.4.6","0.4.5","0.4.4","0.4.3","0.4.2","0.4.1","0.4.0","0.3.6"],"version":"1.0.3","ndf":null,"displayable":null,"loadKeys":[]},{"name":"mednist_ddpm","versions":["1.0.3","1.0.2","1.0.1"],"version":"1.0.3","ndf":{"inputs":{"image":{"type":"image","format":"magnitude","modality":"xray","num_channels":1,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"image","format":"magnitude","channel_def":{"0":"image"}}}},"displayable":null,"loadKeys":[]},{"name":"mednist_gan","versions":["0.4.4","0.4.3","0.4.2","0.4.1","0.4.0","0.3.0","0.2.0","0.1.0"],"version":"0.4.4","ndf":{"inputs":{"latent":{"type":"tuples","format":"latent","num_channels":0,"channel_def":{}}},"outputs":{"pred":{"type":"image","format":"magnitude","channel_def":{"0":"image"}}}},"displayable":null,"loadKeys":[]},{"name":"mednist_reg","versions":["0.0.7","0.0.6","0.0.5","0.0.4","0.0.3","0.0.2","0.0.1"],"version":"0.0.8","ndf":{"inputs":{"image":{"type":"image","format":"magnitude","num_channels":2,"channel_def":{"0":"moving image","1":"fixed image"}}},"outputs":{"pred":{"type":"image","format":"magnitude","channel_def":{"0":"image"}}}},"displayable":null,"loadKeys":[]},{"name":"multi_organ_segmentation","versions":["0.0.6","0.0.5","0.0.4","0.0.3"],"version":"0.0.7","ndf":{"inputs":{"image":{"type":"image","format":"hounsfield","modality":"CT","num_channels":1,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"image","format":"segmentation","channel_def":{"0":"background","1":"artery","2":"portal vein","3":"liver","4":"spleen","5":"stomach","6":"gallbladder","7":"pancreas"}}}},"displayable":null,"loadKeys":[]},{"name":"pancreas_ct_dints_segmentation","versions":["0.5.2","0.5.1","0.5.0","0.4.9","0.4.8","0.4.7","0.4.6","0.4.5","0.4.4","0.4.3","0.4.2","0.4.1","0.4.0","0.3.9","0.3.8","0.3.7","0.3.6","0.3.5","0.3.4","0.3.3","0.3.2","0.3.1","0.3.0","0.2.0","0.1.1","0.1.0"],"version":"0.5.4","ndf":{"inputs":{"image":{"type":"image","format":"hounsfield","modality":"CT","num_channels":1,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"image","format":"segmentation","channel_def":{"0":"background","1":"pancreas","2":"pancreatic tumor"}}}},"displayable":null,"loadKeys":[]},{"name":"pathology_nuclei_classification","versions":["0.2.2","0.2.1","0.2.0","0.1.9","0.1.8","0.1.7","0.1.6","0.1.5","0.1.4","0.1.3","0.1.2","0.1.1","0.1.0","0.0.9","0.0.8","0.0.7","0.0.6","0.0.5","0.0.4","0.0.3","0.0.2","0.0.1"],"version":"0.2.4","ndf":{"inputs":{"image":{"type":"magnitude","format":"RGB","modality":"regular","num_channels":4,"channel_def":{"0":"R","1":"G","2":"B","3":"Mask"}}},"outputs":{"pred":{"type":"probabilities","format":"classes","channel_def":{"0":"Other","1":"Inflammatory","2":"Epithelial","3":"Spindle-Shaped"}}}},"displayable":null,"loadKeys":["image"]},{"name":"pathology_nuclei_segmentation_classification","versions":["0.2.8","0.2.7","0.2.6","0.2.5","0.2.4","0.2.3","0.2.2","0.2.1","0.2.0","0.1.9","0.1.8","0.1.7","0.1.6","0.1.5","0.1.4","0.1.3","0.1.2","0.1.1","0.1.0"],"version":"0.2.9","ndf":{"inputs":{"image":{"type":"image","format":"magnitude","num_channels":3,"channel_def":{"0":"image"}}},"outputs":{"nucleus_prediction":{"type":"probability","format":"segmentation","channel_def":{"0":"background","1":"nuclei"}},"horizontal_vertical":{"type":"probability","format":"regression","channel_def":{"0":"horizontal distances map","1":"vertical distances map"}},"type_prediction":{"type":"probability","format":"classification","channel_def":{"0":"background","1":"type of nucleus for each pixel"}}}},"displayable":null,"loadKeys":["image"]},{"name":"pathology_nuclick_annotation","versions":["0.2.3","0.2.2","0.2.1","0.2.0","0.1.9","0.1.8","0.1.7","0.1.6","0.1.5","0.1.4","0.1.3","0.1.2","0.1.1","0.1.0","0.0.9","0.0.8","0.0.7","0.0.6","0.0.5","0.0.4","0.0.3","0.0.2","0.0.1"],"version":"0.2.5","ndf":{"inputs":{"image":{"type":"png","format":"RGB","modality":"regular","num_channels":5,"channel_def":{"0":"R","1":"G","2":"B","3":"+ve Signal","4":"-ve Signal"}}},"outputs":{"pred":{"type":"image","format":"segmentation","channel_def":{"0":"Nuclei"}}}},"displayable":null,"loadKeys":["image"]},{"name":"pathology_tumor_detection","versions":["0.6.4","0.6.3","0.6.2","0.6.1","0.6.0","0.5.9","0.5.8","0.5.7","0.5.6","0.5.5","0.5.4","0.5.2","0.5.1","0.5.0","0.4.9","0.4.8","0.4.7","0.4.6","0.4.5","0.4.4","0.4.3","0.4.2","0.4.1","0.4.0","0.3.3","0.3.2","0.3.1","0.3.0","0.2.0","0.1.1","0.1.0"],"version":"0.6.4","ndf":{"inputs":{"image":{"type":"image","format":"magnitude","num_channels":3,"channel_def":{"0":"R","1":"G","2":"B"}}},"outputs":{"pred":{"type":"probability","format":"classification","channel_def":{"0":"metastasis"}}}},"displayable":null,"loadKeys":[]},{"name":"pediatric_abdominal_ct_segmentation","versions":["0.4.6","0.4.5","0.4.4"],"version":"0.4.8","ndf":{"inputs":{"image":{"type":"image","format":"hounsfield","modality":"CT","num_channels":1,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"image","format":"segmentation"}}},"displayable":null,"loadKeys":[]},{"name":"prostate_mri_anatomy","versions":["0.3.6","0.3.5","0.3.4","0.3.3","0.3.2","0.3.1","0.3.0","0.2.0","0.1.1","0.1.0"],"version":"0.3.7","ndf":{"inputs":{"image":{"type":"image","format":"magnitude","modality":"MR","num_channels":1,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"image","format":"labels","channel_def":{"0":"background","1":"central gland","2":"peripheral zone"}}}},"displayable":null,"loadKeys":["image"]},{"name":"renalStructures_CECT_segmentation","versions":["0.2.3","0.2.2","0.2.1","0.2.0","0.1.0"],"version":"0.2.4","ndf":{"inputs":{"image":{"type":"image","format":"hounsfield","modality":"CT","num_channels":3,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"image","format":"segmentation","channel_def":{"0":"background","1":"artery","2":"vein","3":"ureter","4":"neoplasm","5":"parenchyma"}}}},"displayable":null,"loadKeys":["artery","vein","excret"]},{"name":"renalStructures_UNEST_segmentation","versions":["0.2.7","0.2.6","0.2.5","0.2.4","0.2.3","0.2.2","0.2.1","0.2.0","0.1.3","0.1.2","0.1.1","0.1.0"],"version":"0.2.8","ndf":{"inputs":{"image":{"type":"image","format":"hounsfield","modality":"CT","num_channels":1,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"image","format":"segmentation","channel_def":{"0":"background","1":"kidney cortex","2":"medulla","3":"pelvicalyceal system"}}}},"displayable":null,"loadKeys":["image"]},{"name":"retinalOCT_RPD_segmentation","versions":["0.0.1"],"version":"0.0.2","ndf":{"inputs":{"image":{"type":"image","format":"magnitude","modality":"OCT","num_channels":1,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"dictionary","format":"COCO","channel_def":{"0":"RPD"}}}},"displayable":null,"loadKeys":[]},{"name":"segmentation_template","versions":["0.0.4","0.0.3","0.0.2","0.0.1"],"version":"0.0.4","ndf":{"inputs":{"image":{"type":"image","format":"magnitude","modality":"none","num_channels":1,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"image","format":"segmentation","channel_def":{"0":"background","1":"category 1","2":"category 2","3":"category 3"}}}},"displayable":null,"loadKeys":[]},{"name":"spleen_ct_segmentation","versions":["0.6.1","0.6.0","0.5.9","0.5.8","0.5.7","0.5.6","0.5.5","0.5.4","0.5.3","0.5.2","0.5.1","0.5.0","0.4.9","0.4.8","0.4.7","0.4.6","0.4.5","0.4.4","0.4.3","0.4.2","0.4.1","0.4.0","0.3.9","0.3.8","0.3.7","0.3.6","0.3.5","0.3.4","0.3.3","0.3.2","0.3.1","0.2.0","0.1.1","0.1.0"],"version":"0.6.1","ndf":{"inputs":{"image":{"type":"image","format":"hounsfield","modality":"CT","num_channels":1,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"image","format":"segmentation","channel_def":{"0":"background","1":"spleen"}}}},"displayable":null,"loadKeys":["image"]},{"name":"spleen_deepedit_annotation","versions":["0.5.8","0.5.7","0.5.6","0.5.5","0.5.4","0.5.3","0.5.2","0.5.1","0.5.0","0.4.9","0.4.8","0.4.7","0.4.6","0.4.5","0.4.4","0.4.3","0.4.2","0.4.1","0.4.0","0.3.9","0.3.8","0.3.7","0.3.6","0.3.5","0.3.4","0.3.3","0.3.2","0.3.1","0.3.0","0.2.0","0.1.0"],"version":"0.5.10","ndf":{"inputs":{"image":{"type":"image","format":"hounsfield","modality":"CT","num_channels":3,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"image","format":"segmentation","channel_def":{"0":"background","1":"spleen"}}}},"displayable":null,"loadKeys":["image"]},{"name":"swin_unetr_btcv_segmentation","versions":["0.5.8","0.5.7","0.5.6","0.5.5","0.5.4","0.5.3","0.5.2","0.5.1","0.5.0","0.4.9","0.4.8","0.4.7","0.4.6","0.4.5","0.4.4","0.4.2","0.4.1","0.4.0","0.3.9","0.3.8","0.3.7","0.3.6","0.3.5","0.3.4","0.3.3","0.3.2","0.3.1","0.3.0","0.2.0","0.1.0"],"version":"0.6.0","ndf":{"inputs":{"image":{"type":"image","format":"hounsfield","modality":"CT","num_channels":1,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"image","format":"segmentation","channel_def":{"0":"background","1":"spleen","2":"Right Kidney","3":"Left Kideny","4":"Gallbladder","5":"Esophagus","6":"Liver","7":"Stomach","8":"Aorta","9":"IVC","10":"Portal and Splenic Veins","11":"Pancreas","12":"Right adrenal gland","13":"Left adrenal gland"}}}},"displayable":null,"loadKeys":["image"]},{"name":"valve_landmarks","versions":["0.5.2","0.5.1","0.5.0","0.4.3","0.4.2","0.4.1","0.4.0","0.3.0","0.2.0","0.1.0"],"version":"0.5.3","ndf":{"inputs":{"image":{"type":"image","format":"magnitude","modality":"MR","num_channels":1,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"tuples","format":"points","channel_def":{"0":"Y Dimension","1":"X Dimension"}}}},"displayable":null,"loadKeys":[]},{"name":"ventricular_short_axis_3label","versions":["0.3.5","0.3.4","0.3.3","0.3.2","0.3.1","0.3.0","0.2.0","0.1.0"],"version":"0.3.5","ndf":{"inputs":{"image":{"type":"image","format":"magnitude","modality":"MR","num_channels":1,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"image","format":"segmentation","channel_def":{"0":"background","1":"lv_pool","2":"myocardium","3":"rv_pool"}}}},"displayable":null,"loadKeys":["image"]},{"name":"vista2d","versions":["0.4.0","0.3.1","0.3.0","0.2.9","0.2.8","0.2.7","0.2.6","0.2.5","0.2.4","0.2.3","0.2.2","0.2.1"],"version":"0.4.1","ndf":{"inputs":{"image":{"type":"image","format":"RGB","num_channels":3,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"image","format":"segmentation"}}},"displayable":null,"loadKeys":[]},{"name":"vista3d","versions":["0.5.11","0.5.10","0.5.8","0.5.7","0.5.6","0.5.5","0.5.4","0.5.3","0.5.2","0.5.1","0.5.0","0.4.9","0.4.8","0.4.7","0.4.6","0.4.5","0.4.4","0.4.3","0.4.2","0.4.1"],"version":"0.5.13","ndf":{"inputs":{"image":{"type":"image","format":"hounsfield","modality":"CT","num_channels":1,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"image","format":"segmentation","channel_def":{"0":"background","1":"liver","2":"kidney","3":"spleen","4":"pancreas","5":"right kidney","6":"aorta","7":"inferior vena cava","8":"right adrenal gland","9":"left adrenal gland","10":"gallbladder","11":"esophagus","12":"stomach","13":"duodenum","14":"left kidney","15":"bladder","16":"prostate or uterus","17":"portal vein and splenic vein","18":"rectum","19":"small bowel","20":"lung","21":"bone","22":"brain","23":"lung tumor","24":"pancreatic tumor","25":"hepatic vessel","26":"hepatic tumor","27":"colon cancer primaries","28":"left lung upper lobe","29":"left lung lower lobe","30":"right lung upper lobe","31":"right lung middle lobe","32":"right lung lower lobe","33":"vertebrae L5","34":"vertebrae L4","35":"vertebrae L3","36":"vertebrae L2","37":"vertebrae L1","38":"vertebrae T12","39":"vertebrae T11","40":"vertebrae T10","41":"vertebrae T9","42":"vertebrae T8","43":"vertebrae T7","44":"vertebrae T6","45":"vertebrae T5","46":"vertebrae T4","47":"vertebrae T3","48":"vertebrae T2","49":"vertebrae T1","50":"vertebrae C7","51":"vertebrae C6","52":"vertebrae C5","53":"vertebrae C4","54":"vertebrae C3","55":"vertebrae C2","56":"vertebrae C1","57":"trachea","58":"left iliac artery","59":"right iliac artery","60":"left iliac vena","61":"right iliac vena","62":"colon","63":"left rib 1","64":"left rib 2","65":"left rib 3","66":"left rib 4","67":"left rib 5","68":"left rib 6","69":"left rib 7","70":"left rib 8","71":"left rib 9","72":"left rib 10","73":"left rib 11","74":"left rib 12","75":"right rib 1","76":"right rib 2","77":"right rib 3","78":"right rib 4","79":"right rib 5","80":"right rib 6","81":"right rib 7","82":"right rib 8","83":"right rib 9","84":"right rib 10","85":"right rib 11","86":"right rib 12","87":"left humerus","88":"right humerus","89":"left scapula","90":"right scapula","91":"left clavicula","92":"right clavicula","93":"left femur","94":"right femur","95":"left hip","96":"right hip","97":"sacrum","98":"left gluteus maximus","99":"right gluteus maximus","100":"left gluteus medius","101":"right gluteus medius","102":"left gluteus minimus","103":"right gluteus minimus","104":"left autochthon","105":"right autochthon","106":"left iliopsoas","107":"right iliopsoas","108":"left atrial appendage","109":"brachiocephalic trunk","110":"left brachiocephalic vein","111":"right brachiocephalic vein","112":"left common carotid artery","113":"right common carotid artery","114":"costal cartilages","115":"heart","116":"left kidney cyst","117":"right kidney cyst","118":"prostate","119":"pulmonary vein","120":"skull","121":"spinal cord","122":"sternum","123":"left subclavian artery","124":"right subclavian artery","125":"superior vena cava","126":"thyroid gland","127":"vertebrae S1","128":"bone lesion","129":"kidney mass","130":"liver tumor","131":"vertebrae L6","132":"airway"}}}},"displayable":null,"loadKeys":["image"]},{"name":"wholeBody_ct_segmentation","versions":["0.2.7","0.2.6","0.2.5","0.2.4","0.2.3","0.2.2","0.2.1","0.2.0","0.1.9","0.1.8","0.1.7","0.1.6","0.1.5","0.1.4","0.1.3","0.1.2","0.1.1","0.1.0"],"version":"0.2.9","ndf":{"inputs":{"image":{"type":"image","format":"hounsfield","modality":"CT","num_channels":1,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"image","format":"segmentation","channel_def":{"0":"background","1":"spleen","2":"kidney_right","3":"kidney_left","4":"gallbladder","5":"liver","6":"stomach","7":"aorta","8":"inferior_vena_cava","9":"portal_vein_and_splenic_vein","10":"pancreas","11":"adrenal_gland_right","12":"adrenal_gland_left","13":"lung_upper_lobe_left","14":"lung_lower_lobe_left","15":"lung_upper_lobe_right","16":"lung_middle_lobe_right","17":"lung_lower_lobe_right","18":"vertebrae_L5","19":"vertebrae_L4","20":"vertebrae_L3","21":"vertebrae_L2","22":"vertebrae_L1","23":"vertebrae_T12","24":"vertebrae_T11","25":"vertebrae_T10","26":"vertebrae_T9","27":"vertebrae_T8","28":"vertebrae_T7","29":"vertebrae_T6","30":"vertebrae_T5","31":"vertebrae_T4","32":"vertebrae_T3","33":"vertebrae_T2","34":"vertebrae_T1","35":"vertebrae_C7","36":"vertebrae_C6","37":"vertebrae_C5","38":"vertebrae_C4","39":"vertebrae_C3","40":"vertebrae_C2","41":"vertebrae_C1","42":"esophagus","43":"trachea","44":"heart_myocardium","45":"heart_atrium_left","46":"heart_ventricle_left","47":"heart_atrium_right","48":"heart_ventricle_right","49":"pulmonary_artery","50":"brain","51":"iliac_artery_left","52":"iliac_artery_right","53":"iliac_vena_left","54":"iliac_vena_right","55":"small_bowel","56":"duodenum","57":"colon","58":"rib_left_1","59":"rib_left_2","60":"rib_left_3","61":"rib_left_4","62":"rib_left_5","63":"rib_left_6","64":"rib_left_7","65":"rib_left_8","66":"rib_left_9","67":"rib_left_10","68":"rib_left_11","69":"rib_left_12","70":"rib_right_1","71":"rib_right_2","72":"rib_right_3","73":"rib_right_4","74":"rib_right_5","75":"rib_right_6","76":"rib_right_7","77":"rib_right_8","78":"rib_right_9","79":"rib_right_10","80":"rib_right_11","81":"rib_right_12","82":"humerus_left","83":"humerus_right","84":"scapula_left","85":"scapula_right","86":"clavicula_left","87":"clavicula_right","88":"femur_left","89":"femur_right","90":"hip_left","91":"hip_right","92":"sacrum","93":"face","94":"gluteus_maximus_left","95":"gluteus_maximus_right","96":"gluteus_medius_left","97":"gluteus_medius_right","98":"gluteus_minimus_left","99":"gluteus_minimus_right","100":"autochthon_left","101":"autochthon_right","102":"iliopsoas_left","103":"iliopsoas_right","104":"urinary_bladder"}}}},"displayable":{"highres":true,"sw_overlap":0.25,"sw_batch_size":1},"loadKeys":["image"]},{"name":"wholeBrainSeg_Large_UNEST_segmentation","versions":["0.2.7","0.2.6","0.2.5","0.2.4","0.2.3","0.2.2","0.2.1","0.2.0","0.1.2","0.1.1","0.1.0"],"version":"0.2.8","ndf":{"inputs":{"image":{"type":"image","format":"hounsfield","modality":"MRI","num_channels":1,"channel_def":{"0":"image"}}},"outputs":{"pred":{"type":"image","format":"segmentation","channel_def":{"0":"background","1":"3rd-Ventricle","2":"4th-Ventricle","3":"Right-Accumbens-Area","4":"Left-Accumbens-Area","5":"Right-Amygdala","6":"Left-Amygdala","7":"Brain-Stem","8":"Right-Caudate","9":"Left-Caudate","10":"Right-Cerebellum-Exterior","11":"Left-Cerebellum-Exterior","12":"Right-Cerebellum-White-Matter","13":"Left-Cerebellum-White-Matter","14":"Right-Cerebral-White-Matter","15":"Left-Cerebral-White-Matter","16":"Right-Hippocampus","17":"Left-Hippocampus","18":"Right-Inf-Lat-Vent","19":"Left-Inf-Lat-Vent","20":"Right-Lateral-Ventricle","21":"Left-Lateral-Ventricle","22":"Right-Pallidum","23":"Left-Pallidum","24":"Right-Putamen","25":"Left-Putamen","26":"Right-Thalamus-Proper","27":"Left-Thalamus-Proper","28":"Right-Ventral-DC","29":"Left-Ventral-DC","30":"Cerebellar-Vermal-Lobules-I-V","31":"Cerebellar-Vermal-Lobules-VI-VII","32":"Cerebellar-Vermal-Lobules-VIII-X","33":"Left-Basal-Forebrain","34":"Right-Basal-Forebrain","35":"Right-ACgG--anterior-cingulate-gyrus","36":"Left-ACgG--anterior-cingulate-gyrus","37":"Right-AIns--anterior-insula","38":"Left-AIns--anterior-insula","39":"Right-AOrG--anterior-orbital-gyrus","40":"Left-AOrG--anterior-orbital-gyrus","41":"Right-AnG---angular-gyrus","42":"Left-AnG---angular-gyrus","43":"Right-Calc--calcarine-cortex","44":"Left-Calc--calcarine-cortex","45":"Right-CO----central-operculum","46":"Left-CO----central-operculum","47":"Right-Cun---cuneus","48":"Left-Cun---cuneus","49":"Right-Ent---entorhinal-area","50":"Left-Ent---entorhinal-area","51":"Right-FO----frontal-operculum","52":"Left-FO----frontal-operculum","53":"Right-FRP---frontal-pole","54":"Left-FRP---frontal-pole","55":"Right-FuG---fusiform-gyrus ","56":"Left-FuG---fusiform-gyrus","57":"Right-GRe---gyrus-rectus","58":"Left-GRe---gyrus-rectus","59":"Right-IOG---inferior-occipital-gyrus","60":"Left-IOG---inferior-occipital-gyrus","61":"Right-ITG---inferior-temporal-gyrus","62":"Left-ITG---inferior-temporal-gyrus","63":"Right-LiG---lingual-gyrus","64":"Left-LiG---lingual-gyrus","65":"Right-LOrG--lateral-orbital-gyrus","66":"Left-LOrG--lateral-orbital-gyrus","67":"Right-MCgG--middle-cingulate-gyrus","68":"Left-MCgG--middle-cingulate-gyrus","69":"Right-MFC---medial-frontal-cortex","70":"Left-MFC---medial-frontal-cortex","71":"Right-MFG---middle-frontal-gyrus","72":"Left-MFG---middle-frontal-gyrus","73":"Right-MOG---middle-occipital-gyrus","74":"Left-MOG---middle-occipital-gyrus","75":"Right-MOrG--medial-orbital-gyrus","76":"Left-MOrG--medial-orbital-gyrus","77":"Right-MPoG--postcentral-gyrus","78":"Left-MPoG--postcentral-gyrus","79":"Right-MPrG--precentral-gyrus","80":"Left-MPrG--precentral-gyrus","81":"Right-MSFG--superior-frontal-gyrus","82":"Left-MSFG--superior-frontal-gyrus","83":"Right-MTG---middle-temporal-gyrus","84":"Left-MTG---middle-temporal-gyrus","85":"Right-OCP---occipital-pole","86":"Left-OCP---occipital-pole","87":"Right-OFuG--occipital-fusiform-gyrus","88":"Left-OFuG--occipital-fusiform-gyrus","89":"Right-OpIFG-opercular-part-of-the-IFG","90":"Left-OpIFG-opercular-part-of-the-IFG","91":"Right-OrIFG-orbital-part-of-the-IFG","92":"Left-OrIFG-orbital-part-of-the-IFG","93":"Right-PCgG--posterior-cingulate-gyrus","94":"Left-PCgG--posterior-cingulate-gyrus","95":"Right-PCu---precuneus","96":"Left-PCu---precuneus","97":"Right-PHG---parahippocampal-gyrus","98":"Left-PHG---parahippocampal-gyrus","99":"Right-PIns--posterior-insula","100":"Left-PIns--posterior-insula","101":"Right-PO----parietal-operculum","102":"Left-PO----parietal-operculum","103":"Right-PoG---postcentral-gyrus","104":"Left-PoG---postcentral-gyrus","105":"Right-POrG--posterior-orbital-gyrus","106":"Left-POrG--posterior-orbital-gyrus","107":"Right-PP----planum-polare","108":"Left-PP----planum-polare","109":"Right-PrG---precentral-gyrus","110":"Left-PrG---precentral-gyrus","111":"Right-PT----planum-temporale","112":"Left-PT----planum-temporale","113":"Right-SCA---subcallosal-area","114":"Left-SCA---subcallosal-area","115":"Right-SFG---superior-frontal-gyrus","116":"Left-SFG---superior-frontal-gyrus","117":"Right-SMC---supplementary-motor-cortex","118":"Left-SMC---supplementary-motor-cortex","119":"Right-SMG---supramarginal-gyrus","120":"Left-SMG---supramarginal-gyrus","121":"Right-SOG---superior-occipital-gyrus","122":"Left-SOG---superior-occipital-gyrus","123":"Right-SPL---superior-parietal-lobule","124":"Left-SPL---superior-parietal-lobule","125":"Right-STG---superior-temporal-gyrus","126":"Left-STG---superior-temporal-gyrus","127":"Right-TMP---temporal-pole","128":"Left-TMP---temporal-pole","129":"Right-TrIFG-triangular-part-of-the-IFG","130":"Left-TrIFG-triangular-part-of-the-IFG","131":"Right-TTG---transverse-temporal-gyrus","132":"Left-TTG---transverse-temporal-gyrus"}}}},"displayable":null,"loadKeys":["image"]}]};
// <catalog:end>

/** Colab の T4 で最後まで通した Bundle（ジョブの完走とラベルが返るところまで。結果の正しさは AV-MON-001 の検証表）。 */
export const RAN = {
  date: "2026-10-03",
  names: [
    "spleen_ct_segmentation", "wholeBody_ct_segmentation", "swin_unetr_btcv_segmentation", "multi_organ_segmentation",
    "pancreas_ct_dints_segmentation", "renalStructures_UNEST_segmentation", "prostate_mri_anatomy",
    "wholeBrainSeg_Large_UNEST_segmentation",
  ],
};

/** 表示名（日本語）。一覧に無いものは Bundle 名のまま出す。 */
const JA = {
  spleen_ct_segmentation: "脾臓",
  wholeBody_ct_segmentation: "全身 104 臓器",
  swin_unetr_btcv_segmentation: "腹部 13 臓器（BTCV）",
  multi_organ_segmentation: "腹部 7 臓器",
  pancreas_ct_dints_segmentation: "膵臓・膵腫瘍",
  renalStructures_UNEST_segmentation: "腎臓の構造（造影 CT）",
  prostate_mri_anatomy: "前立腺（T2 MR）",
  wholeBrainSeg_Large_UNEST_segmentation: "脳 133 領域（T1 MR）",
};

/** 判定は通るが、いまの実行コードでは動かない見込みのもの（理由つき）。選べない。 */
export const NOT_YET = {};

/**
 * 画像のほかに「どこを・何を」を渡すモデル。名前で引く（設定の形からは見分けられない）。
 * labels = ラベル番号（vista3d の label_prompt）、points = 点（陽性・陰性）。
 */
export const PROMPTS = {
  vista3d: { labels: true, points: true },
  // 入力のチャネル数 3 = 画像 1 + 点の信号 2（spleen・background）。画像として重ねるのは 1 本
  spleen_deepedit_annotation: { labels: false, points: true, guidanceChannels: 2 },
};

/**
 * 入力の配列の軸を揃えて渡す Bundle（名前で引く。ここに無い Bundle は元の格子のまま渡す）。
 * Bundle 自身が Orientationd（RAS）を持つ spleen・wholeBody・swin_unetr・renalStructures・prostate・vista3d・DeepEdit は要らない。
 * 持たない Bundle は、軸の期待が Bundle の資料に無いので、実測した Bundle だけを入れる（他は未測定）。
 *  - wholeBrainSeg_Large_UNEST_segmentation: 配列の第 1 軸が患者の右へ増える並び（RAS）で左右ラベルが合う。
 *    MNI305 に位置合わせした 1 例で 62 組中 57 組が合い、(L,P,S)・(L,A,I) では 1 組（2026-11-02、Colab T4）。
 */
export const INPUT_ORIENTATION = {
  wholeBrainSeg_Large_UNEST_segmentation: "RAS",
};

/**
 * 結果のうち、モデルへ渡した画像が背景の画素のラベルを 0 にする Bundle（名前で引く。ここに無い Bundle は何も変えない）。
 * "zero" = 画像の値が 0 の画素。モデル自身の NormalizeIntensityd(nonzero=True) が 0 を背景とみなすのと同じ定義で、しきい値は無い。
 * チャネル 0 の画像だけを見るので、複数チャネルの Bundle は入れない。
 *  - wholeBrainSeg_Large_UNEST_segmentation: 頭蓋除去済みの入力の背景（値 0）にも余計なラベルが出る。
 *    MNI305 に位置合わせした 1 例で、ラベルのある画素の 37.2% が画像=0 の画素にあり、除くと脳マスク内が 62.6% → 99.7%
 *    （2026-11-02、Colab T4）。頭蓋つきの入力は背景が 0 でないので、何も除かれない。
 */
export const BACKGROUND_FROM_INPUT = {
  wholeBrainSeg_Large_UNEST_segmentation: "zero",
};

/** vista3d で、点と一緒に指定できないラベル（Bundle が下位のラベルに分けるもの。docs/inference.md） */
/** 点として読む ROI のツール名（本体の点 ROI と Probe） */
export const POINT_TOOLS = ["GraphyPointROI", "Probe"];

export const VISTA_NO_POINT_LABELS = [2, 20, 21];

/**
 * 点の入力（1 行 1 点）を読む。形式は「x, y, z, 役割」。座標は患者座標（LPS, mm）。
 * 役割は positive / negative（+ / - / 1 / 0 も可）。空行と # で始まる行は読み飛ばす。
 * @param {string} text
 * @returns {{ ok: true, points: { lps: [number, number, number], role: "positive" | "negative" }[] } | { ok: false, error: string }}
 */
export function parsePoints(text) {
  const points = [];
  const lines = String(text ?? "").split(/\r?\n/);
  for (let n = 0; n < lines.length; n++) {
    const line = lines[n].trim();
    if (!line || line.startsWith("#")) continue;
    const parts = line.split(/[\s,]+/).filter(Boolean);
    if (parts.length !== 4) return { ok: false, error: `${n + 1} 行目: 「x, y, z, positive または negative」の 4 項目で書いてください` };
    const xyz = parts.slice(0, 3).map(Number);
    if (parts.slice(0, 3).some((p) => p === "") || xyz.some((v) => !Number.isFinite(v))) return { ok: false, error: `${n + 1} 行目: 座標が数ではありません` };
    const r = parts[3].toLowerCase();
    const role = ["positive", "pos", "+", "1"].includes(r) ? "positive" : ["negative", "neg", "-", "0"].includes(r) ? "negative" : null;
    if (!role) return { ok: false, error: `${n + 1} 行目: 役割は positive か negative です` };
    points.push({ lps: /** @type {[number, number, number]} */ (xyz), role });
  }
  return { ok: true, points };
}

/**
 * 点 ROI（画素座標＋スライス。画素の左上隅が 0）を患者座標（LPS, mm）へ。vol は loadVolume の結果（indexToWorld）。
 * @param {{ points: Array<[number, number]>, sliceIndex: number }} roi
 * @param {{ indexToWorld: number[], dims: [number, number, number] }} vol
 */
export function roiToLps(roi, vol) {
  // getRois の画素座標は「画素の左上隅が 0」。indexToWorld は画素の中心が整数なので 0.5 引く
  const col = roi.points[0][0] - 0.5;
  const row = roi.points[0][1] - 0.5;
  const k = roi.sliceIndex;
  const m = vol.indexToWorld;
  return [0, 1, 2].map((r) => m[r * 4] * col + m[r * 4 + 1] * row + m[r * 4 + 2] * k + m[r * 4 + 3]);
}

/**
 * プロンプト（ラベル番号と点）の組み合わせを検査する。止める理由を返す（無ければ null）。
 * @param {string} bundleName
 * @param {number[]} labels
 * @param {{ role: string }[]} points
 */
export function promptProblem(bundleName, labels, points) {
  const spec = PROMPTS[bundleName];
  if (!spec) return null;
  if (!spec.labels && labels.length) return "このモデルはラベル番号を受け取りません";
  if (bundleName === "vista3d") {
    if (points.length && labels.length > 1) return "点を使うときは、ラベルは 1 つまでです（複数ラベルと点は同時に渡せません）";
    if (points.length && labels.some((l) => VISTA_NO_POINT_LABELS.includes(l))) return `ラベル ${VISTA_NO_POINT_LABELS.join("・")}（腎臓・肺・骨）は点と一緒に使えません。左右などの細かいラベルを選んでください`;
    if (points.length && !points.some((p) => p.role === "positive")) return "点には、陽性（positive）を 1 つ以上入れてください";
  }
  return null;
}

/** 計算機へ送るプロンプト。何も無ければ null（vista3d は null なら全自動、deepedit は点なし） */
export function buildPrompt(bundleName, labels, points) {
  if (!PROMPTS[bundleName] || (!labels.length && !points.length)) return null;
  return { labels, points: points.map((p) => ({ lps: p.lps, role: p.role })) };
}

/** vista3d のラベル選択肢（番号 → 名前）。metadata の出力の channel_def から、0 を除く */
export function vistaLabelOptions(entry) {
  const def = entry?.ndf?.outputs?.pred?.channel_def ?? {};
  return Object.entries(def).filter(([k]) => Number(k) > 0).map(([k, v]) => ({ value: Number(k), name: String(v) }));
}

/**
 * 設定の LoadImaged が読む入力のキー（label は除く）。計算機側の load_keys と同じ規則。
 * @param {any} inference
 * @returns {string[]}
 */
export function loadKeysOf(inference) {
  const walk = (node) => {
    if (Array.isArray(node)) {
      for (const v of node) { const r = walk(v); if (r.length) return r; }
    } else if (node && typeof node === "object") {
      if (node._target_ === "LoadImaged") {
        let ks = node.keys;
        if (typeof ks === "string" && ks.startsWith("@")) ks = inference[ks.slice(1)];
        ks = typeof ks === "string" ? [ks] : Array.isArray(ks) ? ks : [];
        return ks.filter((k) => typeof k === "string" && k !== "label");
      }
      for (const v of Object.values(node)) { const r = walk(v); if (r.length) return r; }
    }
    return [];
  };
  return inference && typeof inference === "object" ? walk(inference) : [];
}

/** シリーズ名にチャネル名が語として入っているか（"T1" が "T1c" に一致しないように、前後が英数字でないときだけ）。 */
export function channelNameMatches(label, name) {
  const esc = String(name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp("(^|[^A-Za-z0-9])" + esc + "(?![A-Za-z0-9])", "i").test(String(label));
}
/**
 * 複数チャネルの入力の並び。順序が Bundle に書かれているときだけ出す（取り違えると結果が壊れる）。
 * 1 チャネル（または入力の形式が無い）なら null。順序が分からなければ order = "unknown"。
 * @returns {{ n: number, names: string[], order: "metadata" | "inference" | "unknown" } | null}
 */
export function channelPlan(entry) {
  const image = entry?.ndf?.inputs && (entry.ndf.inputs.image ?? Object.values(entry.ndf.inputs)[0]);
  const n = Number(image?.num_channels ?? 1) - (PROMPTS[entry?.name]?.guidanceChannels ?? 0);
  if (!(n > 1)) return null;
  const def = image.channel_def && typeof image.channel_def === "object" ? image.channel_def : null;
  const byMeta = def ? Array.from({ length: n }, (_, i) => def[String(i)]) : [];
  if (byMeta.length === n && byMeta.every(Boolean) && new Set(byMeta).size === n) return { n, names: byMeta.map(String), order: "metadata" };
  const keys = entry.loadKeys;
  if (Array.isArray(keys) && keys.length === n && new Set(keys).size === n) return { n, names: keys, order: "inference" };
  return { n, names: Array.from({ length: n }, (_, i) => `チャネル ${i}`), order: "unknown" };
}

/**
 * 出力のラベル番号が channel_def の番号と一致しない Bundle の、実際の番号→名前（設定の後処理から読み取ったもの）。
 * brats は予測の 3 チャネル（TC・WT・ET）を、後処理で BraTS の番号（1・2・4）に直して保存する。
 */
export const LABEL_NAMES = {
  brats_mri_segmentation: {
    1: "腫瘍コア（壊死・非造影。BraTS の 1）",
    2: "浮腫（全腫瘍のうちコア以外。BraTS の 2）",
    4: "造影される腫瘍（BraTS の 4）",
  },
};

/** 判定のラベル表を、番号が channel_def と違う Bundle の実際の番号に差し替える。 */
export function applyLabelNames(verdict, bundleName) {
  const m = LABEL_NAMES[bundleName];
  if (!m) return verdict;
  return { ...verdict, labels: Object.entries(m).map(([k, v]) => ({ value: Number(k), name: v })).sort((a, b) => a.value - b.value) };
}

/**
 * Model Zoo の 1 Bundle を一覧の 1 行にする。取得できなかった値は null（0 や空で埋めない）。
 * @param {string} name
 * @param {string[]} versions model_info.json にある版
 * @param {any} metadata configs/metadata.json（取得できなければ null）
 * @param {any} inference configs/inference.json（JSON でない・取得できなければ null）
 */
export function zooEntry(name, versions, metadata, inference) {
  const f = metadata && metadata.network_data_format;
  const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o && o[k] !== undefined).map((k) => [k, o[k]]));
  const side = (m, keys) => (m && typeof m === "object"
    ? Object.fromEntries(Object.entries(m).map(([k, v]) => [k, pick(v, keys)])) : null);
  const dc = inference && typeof inference.displayable_configs === "object" ? inference.displayable_configs : null;
  return {
    name,
    versions: [...versions].sort((a, b) => b.localeCompare(a, undefined, { numeric: true })),
    version: metadata?.version ?? null,
    ndf: f ? { inputs: side(f.inputs, ["type", "format", "modality", "num_channels", "channel_def"]), outputs: side(f.outputs, ["type", "format", "channel_def"]) } : null,
    displayable: dc,
    loadKeys: loadKeysOf(inference),
  };
}

/** 一覧の 1 行を、表示中のシリーズに対して分類する。 */
export function classify(entry, modality) {
  const plan = channelPlan(entry);
  const v = judge({ network_data_format: entry.ndf ?? undefined }, { modality, channels: plan ? plan.n : 1, guidanceChannels: PROMPTS[entry.name]?.guidanceChannels ?? 0 });
  const ran = RAN.names.includes(entry.name);
  if (!v.ok) return { kind: "stopped", reasons: v.reasons, verdict: v, ran };
  if (NOT_YET[entry.name]) return { kind: "stopped", reasons: [NOT_YET[entry.name]], verdict: v, ran };
  if (plan && plan.order === "unknown") {
    return { kind: "stopped", reasons: [`入力が ${plan.n} チャネルで、並びの意味（どのシリーズをどの順に重ねるか）が Bundle に書かれていません`], verdict: v, ran };
  }
  return { kind: ran ? "ran" : "untested", reasons: [], verdict: v, ran };
}

export const labelOf = (entry) => JA[entry.name] ?? entry.name;

const OTHER = "__other__";
const NAME_RE = /^[A-Za-z0-9][A-Za-z0-9_.-]*(\/[A-Za-z0-9][A-Za-z0-9_.-]*)?$/;

// ---------------------------------------------------------------------------
// 計算機の上で走る Python（下見と推論で共通）。先頭に GRAPHY（mode・bundle・overrides）が足される。
// ---------------------------------------------------------------------------
/** 事前チェックと本処理で共通の前半（Colab 判定・パッケージの有無） */
export const PY_ENV = String.raw`
import glob, json, os, re, subprocess, sys, time
from importlib import metadata as _md


def have(dist):
    try:
        _md.version(dist)
        return True
    except _md.PackageNotFoundError:
        return False


def importable(mod):
    import importlib.util
    try:
        return importlib.util.find_spec(mod) is not None
    except ModuleNotFoundError:
        return False


# パッケージを自分で入れるのは Colab（使い捨てのランタイム）のときだけ。
# 利用者が自分で立てた Jupyter の環境は書き換えない（足りなければ名前を示して止める）
COLAB = bool(os.environ.get('COLAB_RELEASE_TAG')) or importable('google.colab')
`;

/**
 * 入力の向きを揃える・結果を元の格子へ戻す（本処理だけが使う。単体でも試せるように PY から分けてある）。
 * 揃えるのは Colab の上で NIfTI を書く直前だけで、本体の画像・IOP・IPP・ROI・SEG の座標は変えない。
 */
export const PY_ORIENT = String.raw`
def reorient(img, code):
    """配列の軸を code の並びへ揃える。軸の入れ替えと反転だけで、補間しない（affine も一緒に更新される）。
    'RAS' = 第 1 軸が患者の右へ、第 2 軸が前へ、第 3 軸が上へ増える並び"""
    import nibabel as nib
    if code != 'RAS':
        raise RuntimeError('bad-orientation: ' + str(code))
    return nib.as_closest_canonical(img)


def to_input_grid(lab, out_affine, ras, nx, ny, nz):
    """出力の格子 → 入力の格子（同じなら写すだけ。違えば最近傍で取り直す）。ras は入力の格子の添字 → RAS"""
    import numpy as np
    m = np.linalg.inv(out_affine) @ ras
    resampled = not (lab.shape == (nx, ny, nz) and np.allclose(m, np.eye(4), atol=1e-3))
    if resampled:
        # 先に整数へ丸める（端の画素が計算誤差で -1e-12 になり、範囲外として落ちないように）
        res = np.zeros((nx, ny, nz), np.int32)
        ii, jj = np.meshgrid(np.arange(nx), np.arange(ny), indexing='ij')
        for k in range(nz):
            p = m @ np.stack([ii.ravel(), jj.ravel(), np.full(ii.size, k), np.ones(ii.size)])
            q = np.rint(p[:3]).astype(np.int64)
            inside = np.all((q >= 0) & (q < np.array(lab.shape)[:, None]), axis=0)
            v = np.zeros(ii.size, np.int32)
            v[inside] = lab[q[0, inside], q[1, inside], q[2, inside]]
            res[:, :, k] = v.reshape(nx, ny)
        lab = res
    return lab, resampled


def mask_background(lab, vol_xyz, mode):
    """モデルへ渡した画像が背景の画素のラベルを 0 にする。'zero' = 画像の値が 0 の画素（モデル自身の
    NormalizeIntensityd(nonzero=True) が 0 を背景とみなすのと同じ定義）。lab と vol_xyz は同じ格子の [x, y, z]。
    消した画素数（ラベルがあったものだけ）も返す"""
    if mode != 'zero':
        raise RuntimeError('bad-background: ' + str(mode))
    if lab.shape != vol_xyz.shape:
        raise RuntimeError('bad-background: 画像とラベルの形が違います ' + str(lab.shape) + ' ' + str(vol_xyz.shape))
    bg = (vol_xyz == 0) & (lab != 0)
    lab = lab.copy()
    lab[bg] = 0
    return lab, int(bg.sum())
`;

/**
 * GPU のメモリが足りない見込みのとき、推論の出力を確率にする softmax を省く判断（純粋な関数）。
 * 出力は「チャンネル数 × 画像全体 × float32」で GPU に溜まり、softmax は同じ大きさをもう 1 つ作る（必要量が 2 倍）。
 * argmax の前の softmax は単調なので、省いても最終ラベルは同じ。実測は README と GRAPHY-Next roadmap（第 901 回の調査）。
 */
export const PY_MEMORY = String.raw`
GIB = 1024 ** 3
OVERHEAD_BYTES = GIB   # モデル本体・作業領域の余白（150 枚の実測: 出力 5.04 GiB に対しピーク 10.5 GiB ＝ 2 倍 ＋ 0.4 GiB）
FIT_RATIO = 0.9


def pixdim_voxel_mm3(pixdim):
    """解決後の pixdim（数値、または 3 つの数値の並び）→ 1 画素の体積（mm³）。それ以外は None"""
    ok = lambda v: isinstance(v, (int, float)) and not isinstance(v, bool) and v == v and 0 < v < float('inf')
    if ok(pixdim):
        vals = [float(pixdim)] * 3
    elif isinstance(pixdim, (list, tuple)) and len(pixdim) == 3 and all(ok(v) for v in pixdim):
        vals = [float(v) for v in pixdim]
    else:
        return None
    return vals[0] * vals[1] * vals[2]


def estimate_output_bytes(extent_mm3, pixdim, channels):
    """推論の出力（チャンネル数 × 再標本化後の画素数 × float32）の大きさ。画素数は「入力の物理的な大きさ ÷ 1 画素の体積」
    （軸の対応に依らない）。分からなければ None"""
    vox = pixdim_voxel_mm3(pixdim)
    if vox is None or not channels or channels < 1 or not (extent_mm3 > 0):
        return None
    return int(round(extent_mm3 / vox)) * int(channels) * 4


def softmax_override_path(config):
    """後処理が Activationsd(softmax) の直後に、同じ keys の AsDiscreted(argmax) を置いているときだけ、softmax を切る上書きの
    キーを返す。並びが違う・他の活性化（sigmoid など）がある設定は None（確率を使うかもしれないので触らない）"""
    pp = (config or {}).get('postprocessing')
    tr = pp.get('transforms') if isinstance(pp, dict) else None
    if not isinstance(tr, list):
        return None
    for i in range(len(tr) - 1):
        a, b = tr[i], tr[i + 1]
        if not (isinstance(a, dict) and isinstance(b, dict)):
            continue
        if a.get('_target_') != 'Activationsd' or a.get('softmax') is not True or a.get('sigmoid') or a.get('other'):
            continue
        if b.get('_target_') != 'AsDiscreted' or b.get('argmax') is not True or b.get('keys') != a.get('keys'):
            continue
        return 'postprocessing#transforms#%d#softmax' % i
    return None


def plan_memory(est_bytes, gpu_free_bytes):
    """'default'（今までの方式）か 'no-softmax'。softmax あり = 見積り × 2 ＋ 余白が、GPU の空きの 9 割に収まらないときだけ後者。
    見積りか空きが分からないときは 'default'（見積りの誤りで走る実行を変えない）"""
    if est_bytes is None or gpu_free_bytes is None or gpu_free_bytes <= 0:
        return 'default'
    return 'default' if est_bytes * 2 + OVERHEAD_BYTES <= gpu_free_bytes * FIT_RATIO else 'no-softmax'


def root_cause(stderr):
    """子プロセスの stderr 全体から、失敗の元の例外の行を返す（メモリ不足を優先）。無ければ最後の空でない行。
    末尾の「…を適用中に失敗」だけでは原因が見えない"""
    lines = [l.strip() for l in (stderr or '').splitlines() if l.strip()]
    for l in lines:
        if 'OutOfMemoryError' in l or 'CUDA out of memory' in l or l.startswith('MemoryError'):
            return l
    return lines[-1] if lines else 'unknown error'
`;

/**
 * 返ってきた臓器番号の検査と、強度の逆変換の無効化（実肺 CT の検査で見つかった不具合: 2026-12-17）。
 * 最近の MONAI では NormalizeIntensityd が逆変換できる部品になり、推論後の Invertd が、画像にだけ掛けた
 * 「×標準偏差＋平均」を臓器番号の画像にまで掛ける。臓器番号が 0, 1, 2… から 0, −61.15, 714.09… に化け、
 * SEG の保存が「値が不正か重複」で失敗する。バンドルが宣言する MONAI は 1.4.0 で、そこでは起きない。
 */
export const PY_LABELS = String.raw`
import numpy as np


def check_label_values(lab, channel_def=None):
    """臓器番号は 0 以上の整数のはず。そうでなければ補正せず止める（壊れた結果を黙って使わない）。"""
    a = np.asarray(lab)
    if a.size == 0:
        return
    if not np.isfinite(a).all():
        raise RuntimeError('label-values-corrupt: 臓器番号に NaN・無限大があります。結果は使えません')
    lo, hi = float(a.min()), float(a.max())
    frac = float(np.max(np.abs(a - np.rint(a))))
    ids = [int(k) for k in (channel_def or {}) if str(k).lstrip('-').isdigit()]
    top = max(ids + [255]) if ids else None   # 255 は vista3d が「推論していない所」に使う
    if frac > 1e-3 or lo < 0 or (top is not None and hi > top):
        u = np.unique(a)
        raise RuntimeError('label-values-corrupt: 臓器番号が整数・範囲内ではありません（最小 %.4g・最大 %.4g・整数からのずれ %.4g・値の例 %s）。'
                           '推論後の逆変換が臓器番号に掛かった可能性があります。結果は使えません'
                           % (lo, hi, frac, [round(float(x), 3) for x in u[:5]]))


INTENSITY_INVERSE_SRC = '''
def neutralize_intensity_inverse():
    """
    強度の部品（NormalizeIntensityd など）の inverse を、値を変えずに痕跡だけ取り除く版に差し替える。
    Invertd が臓器番号に強度の逆変換を掛けないため。痕跡は残すと、後続の Spacingd・Orientationd の逆で不一致になる。
    差し替えたクラス名を返す（古い MONAI で逆変換できない部品が無ければ空）。
    """
    import inspect
    try:
        from monai.transforms import InvertibleTransform, MapTransform
        import monai.transforms.intensity.array as A
        import monai.transforms.intensity.dictionary as D
    except Exception:
        return []

    def keep_values_array(self, data):
        self.pop_transform(data)
        return data

    def keep_values_dict(self, data):
        d = dict(data)
        for key in self.key_iterator(d):
            self.pop_transform(d, key, check=False)   # 痕跡は内側の配列版の部品が積むので、辞書版の id では照合しない
        return d

    done = []
    for mod in (A, D):
        for name, cls in inspect.getmembers(mod, inspect.isclass):
            if cls.__module__ != mod.__name__ or not issubclass(cls, InvertibleTransform) or 'inverse' not in cls.__dict__:
                continue
            cls.inverse = keep_values_dict if issubclass(cls, MapTransform) else keep_values_array
            done.append(name)
    return done
'''
exec(INTENSITY_INVERSE_SRC)
`;

export const PY = PY_ENV + PY_ORIENT + PY_MEMORY + PY_LABELS + String.raw`
B = GRAPHY['bundle']
OVR = GRAPHY.get('overrides') or {}
ORIENT = GRAPHY.get('orientation')   # 入力の軸の並びを揃える Bundle だけ（INPUT_ORIENTATION）。無ければ元の格子のまま
BG = GRAPHY.get('background')        # 入力が背景の画素のラベルを消す Bundle だけ（BACKGROUND_FROM_INPUT）
PROMPT = GRAPHY.get('prompt') or {'labels': [], 'points': []}
T0 = time.time()
STAGES = {}


def stage(name, p):
    STAGES[name] = round(time.time() - T0, 1)
    print('__progress__', p, name, flush=True)


def pip(*pk):
    if not COLAB:
        # 画面が導入コマンドを出せるよう「名前|使われる Python」の形にする（JS の missingPackages が読む）
        raise RuntimeError('missing-packages: ' + ' '.join(pk) + '|' + sys.executable)
    subprocess.check_call([sys.executable, '-m', 'pip', 'install', '-q', '--disable-pip-version-check', *pk])


# Bundle は実行フォルダの外に置く（同じランタイムなら 2 回目はダウンロードしない）
CACHE = '/content/graphy-cache' if COLAB else os.path.join(os.path.expanduser('~'), '.graphy-cache')

# MONAI 公式の Bundle は、モデルの構造ファイル（DiNTS の search_code_*.pt など）に numpy の配列が入っていて、
# PyTorch 2.6 以降の既定（weights_only=True）では読めない。公式（Model Zoo・Hugging Face の MONAI 組織）に限って
# 従来の読み込みを許す。誰でも置ける任意のリポジトリには許さない（pickle でコードを実行される余地を残さない）
OFFICIAL = '/' not in B['name'] or B['name'].startswith('MONAI/')
if OFFICIAL:
    os.environ.setdefault('TORCH_FORCE_NO_WEIGHTS_ONLY_LOAD', '1')

stage('setup', 0.02)
# torch が無いと monai の import が分かりにくい例外で落ちるので、ここで名前を示して止める。
# ignite は monai より先に入れる（monai は import の時点で ignite の有無を覚えるので、あとから入れても効かない）。
# Bundle の評価器・ハンドラ（monai.engines / monai.handlers）はほとんどが ignite を使う
missing = [d for d, m in (('torch', 'torch'), ('pytorch-ignite', 'ignite'), ('monai', 'monai'), ('nibabel', 'nibabel')) if not importable(m)]
if missing:
    pip(*missing)
import numpy as np
import monai
from monai.bundle import ConfigParser
from monai.bundle import download as bundle_download


def fetch():
    name, repo = B['name'], None
    if '/' in name:
        repo, name = name, name.split('/')[-1]
    # 版ごとに分ける（名前だけだと、別の版が残っていたときにそれを使ってしまう）
    bdir = os.path.join(CACHE, 'bundles', B['version']) if B.get('version') else os.path.join(CACHE, 'bundles')
    root = os.path.join(bdir, name)
    meta = os.path.join(root, 'configs', 'metadata.json')
    if os.path.isfile(meta):
        return root
    os.makedirs(bdir, exist_ok=True)
    errors = []
    sources = [('huggingface_hub', repo)] if repo else [('monaihosting', None), ('huggingface_hub', 'MONAI/' + name)]
    for src, rp in sources:
        try:
            kw = dict(name=name, bundle_dir=bdir, source=src, progress=False)
            if B.get('version'):
                kw['version'] = B['version']
            if rp:
                kw['repo'] = rp
            bundle_download(**kw)
            if os.path.isfile(meta):
                return root
            errors.append(src + ': no configs/metadata.json')
        except Exception as e:
            errors.append(src + ': ' + str(e)[:300])
    raise RuntimeError('bundle-download-failed: ' + ' | '.join(errors))


def inference_config(root):
    for n in ('inference.json', 'inference.yaml', 'inference.yml'):
        p = os.path.join(root, 'configs', n)
        if os.path.isfile(p):
            return p
    raise RuntimeError('no-inference-config: configs/inference.(json|yaml) がありません')


def head(path, n=3000):
    try:
        with open(path, encoding='utf-8', errors='replace') as f:
            return f.read(n)
    except OSError:
        return None


def gpu():
    try:
        import torch
        if torch.cuda.is_available():
            return {'name': torch.cuda.get_device_name(0),
                    'peakMiB': round(torch.cuda.max_memory_allocated() / 1048576)}
    except Exception:
        pass
    return None


def norm(m):
    u = str(m or '').upper()
    return 'MR' if u == 'MRI' else u


def judge(meta, modality, channels=1, guidance=0):
    """このシリーズに使えるか。止めるのは明らかに合わないときだけ（プラグインの judge と同じ規則）。"""
    reasons = []
    fmt = meta.get('network_data_format') or {}
    ins, outs = fmt.get('inputs') or {}, fmt.get('outputs') or {}
    if not ins or not outs:
        reasons.append('入力・出力の形式（network_data_format）が書かれていないので、セグメンテーションのモデルと確認できません')
    if len(ins) > 1:
        reasons.append('入力が %d つ要るモデルです（%s）。1 シリーズでは動かせません' % (len(ins), '・'.join(ins)))
    image = ins.get('image') or (next(iter(ins.values())) if ins else None)
    if image:
        ch = int(image.get('num_channels') or 1) - guidance
        if ch != channels:
            reasons.append('入力のチャネル数が %d です（選ばれたシリーズは %d 本）。チャネルの数だけシリーズを選んでください' % (ch, channels))
        want = [norm(x) for x in re.split(r'[/,\s]+', str(image.get('modality') or '')) if x]
        have = norm(modality)
        if want and have not in want:
            reasons.append('このモデルは %s 用です（このシリーズは %s）' % ('・'.join(want), have or '不明'))
        # HU の規則はモダリティが書かれていないときだけ（MR なのに hounsfield と書いた Bundle がある）
        if not want and str(image.get('format') or '').lower() == 'hounsfield' and have != 'CT':
            reasons.append('入力は CT の HU 値を前提にしています')
    pred = outs.get('pred') or (next(iter(outs.values())) if outs else None)
    if pred and str(pred.get('format') or '').lower() not in ('segmentation', 'labels', 'label'):
        reasons.append('出力が「%s」です。このサンプルはセグメンテーションだけを扱います' % pred.get('format'))
    return reasons


def drop_unknown_args(config):
    """
    今の MONAI が受け付けない引数を、部品（_target_）の設定から外す。Bundle は作られた版（多くは 1.4）の書き方のままで、
    新しい版で廃止された引数（例: SwinUNETR の img_size）があると組み立てで止まる。外すのは、同名の候補の
    どれにも無い引数だけ（**kwargs を受ける部品は触らない）。外したものは結果に残す。
    """
    import inspect
    import pydoc
    from monai.bundle.config_item import ComponentLocator
    locator = ComponentLocator()
    dropped = []

    def candidates(name):
        if '.' in name:
            obj = pydoc.locate(name)
            return [obj] if obj is not None else []
        mods = locator.get_component_module_name(name) or []
        if isinstance(mods, str):
            mods = [mods]
        return [o for o in (pydoc.locate(m + '.' + name) for m in mods) if o is not None]

    def walk(node, where):
        if isinstance(node, dict):
            target = node.get('_target_')
            if isinstance(target, str) and target and target[0] not in '$@%':
                params, open_kw = set(), False
                for obj in candidates(target):
                    try:
                        sig = inspect.signature(obj)
                    except (TypeError, ValueError):
                        open_kw = True
                        continue
                    params |= set(sig.parameters)
                    open_kw = open_kw or any(q.kind == q.VAR_KEYWORD for q in sig.parameters.values())
                if params and not open_kw:
                    for k in [k for k in node if not k.startswith('_') and k not in params]:
                        node.pop(k)
                        dropped.append(where + target.split('.')[-1] + '.' + k)
            for k, v in node.items():
                walk(v, where + k + '#')
        elif isinstance(node, list):
            for i, v in enumerate(node):
                walk(v, where + str(i) + '#')

    walk(config, '')
    return dropped


def run_id_of(config):
    """推論の入口。新しい Bundle は run、古いものは evaluating。"""
    for k in ('run', 'evaluating', 'inferring'):
        if k in config:
            return k
    raise RuntimeError('no-run-entry: 推論の入口（run / evaluating）が設定にありません')


def load_keys(config):
    """設定の LoadImaged が読む入力のキー（label は除く）。"@名前" は設定の最上位の値で引く。"""
    def keys_of(node):
        if isinstance(node, dict):
            if node.get('_target_') == 'LoadImaged':
                ks = node.get('keys')
                if isinstance(ks, str) and ks.startswith('@'):
                    ks = config.get(ks[1:])
                ks = [ks] if isinstance(ks, str) else list(ks or [])
                return [k for k in ks if isinstance(k, str) and k != 'label']
            for v in node.values():
                r = keys_of(v)
                if r:
                    return r
        elif isinstance(node, list):
            for v in node:
                r = keys_of(v)
                if r:
                    return r
        return []
    return keys_of(config)


def datalist_multi(config, paths):
    """複数チャネル: LoadImaged のキーが 1 つなら、そのキーにパスの並びを渡す（チャネルを重ねて読む）。チャネルごとのキーなら順に割り当てる。"""
    ks = load_keys(config)
    if len(ks) == 1:
        return [{ks[0]: list(paths)}]
    if len(ks) == len(paths):
        return [dict(zip(ks, paths))]
    raise RuntimeError('channel-layout: 入力のキー %s とチャネル数 %d が対応しません' % (ks, len(paths)))


def datalist_key(config):
    """入力の一覧を受ける設定のキー。無ければ datalist（従来どおり）。"""
    for k in ('datalist', 'test_datalist'):
        if k in config:
            return k
    return 'datalist'


def datalist_for(config, image_path):
    """設定のどこかで "@datalist" がそのまま使われていれば dict の一覧、そうでなければパスの一覧。"""
    def raw_use(node):
        if isinstance(node, dict):
            return any(raw_use(v) for v in node.values())
        if isinstance(node, list):
            return any(raw_use(v) for v in node)
        return isinstance(node, str) and node.strip() == '@datalist'
    return [{'image': image_path}] if raw_use(config) else [image_path]


def prompt_style(config):
    """ラベル番号・点を辞書で受ける Bundle か。vista3d は input_dict、DeepEdit は点の変換（AddGuidanceFromPointsDeepEditd）。"""
    return 'input_dict' in config or 'AddGuidanceFromPointsDeepEditd' in json.dumps(config, default=str)


def prompt_inputs(config, prompt, image_path, lps, dims):
    """Bundle へ渡す入力を作る。戻り値は（添字に直した点, run への上書き）。点は元の画像の添字（0 始まり）で、範囲の外は止める。"""
    inv = np.linalg.inv(lps)
    pts = []
    for p in prompt.get('points') or []:
        v = inv @ np.array([p['lps'][0], p['lps'][1], p['lps'][2], 1.0])
        idx = [int(round(float(x))) for x in v[:3]]
        if any(i < 0 or i >= d for i, d in zip(idx, dims)):
            raise RuntimeError('prompt-outside: 点 %s（LPS mm）は画像の外です（添字 %s、大きさ %s）' % (p['lps'], idx, list(dims)))
        pts.append((idx, 1 if p['role'] == 'positive' else 0))
    labels = [int(x) for x in prompt.get('labels') or []]
    if 'input_dict' in config:
        d = {'image': image_path}
        if labels:
            d['label_prompt'] = labels
        if pts:
            d['points'] = [i for i, _ in pts]
            d['point_labels'] = [r for _, r in pts]
        return [{'index': i, 'role': r} for i, r in pts], {'input_dict': d}
    names = list((config.get('label_names') or {}).keys())
    fg = [n for n in names if n != 'background']
    if labels or len(fg) != 1 or 'background' not in names:
        raise RuntimeError('prompt-unsupported: DeepEdit の label_names（%s）が想定（前景 1 つと background）と違います' % names)
    d = {'image': image_path}
    for n in names:
        d[n] = []
    for i, r in pts:
        d[fg[0] if r else 'background'].append(i)
    return [{'index': i, 'role': r} for i, r in pts], {'dataset#data': [d]}


def patch_bundle_code(root):
    """vista3d の点（scripts/evaluator.py）: 今の MONAI では affine が Tensor のまま torch.from_numpy に渡って落ちる。
    処理は変えず、型だけ揃える（ndarray でも Tensor でも通る）。一致する行が無ければ何もしない。戻り値は直した箇所の一覧。"""
    p = os.path.join(root, 'scripts', 'evaluator.py')
    old = 'points = torch.from_numpy(points).to(inputs.device)'
    new = 'points = torch.as_tensor(np.asarray(points)).to(inputs.device)'
    if not os.path.isfile(p):
        return []
    text = open(p, encoding='utf-8').read()
    if old not in text:
        return []
    open(p, 'w', encoding='utf-8').write(text.replace(old, new))
    return ['scripts/evaluator.py: ' + old + ' -> ' + new]


root = fetch()
meta_path = os.path.join(root, 'configs', 'metadata.json')
meta = json.load(open(meta_path, encoding='utf-8'))
inf_path = inference_config(root)
stage('fetched', 0.25)

# モデルの説明は、合わなくても先に書いて返す（プラグインが画面に出す）
N_CH = int(GRAPHY.get('channels') or 1)
zs = [np.load('inputs/%d.npz' % i) for i in range(N_CH)]
metas = [json.loads(bytes(zz['meta.json'])) if 'meta.json' in zz.files else {} for zz in zs]
series_meta = metas[0]
reasons = judge(meta, series_meta.get('modality'), N_CH, int(GRAPHY.get('guidanceChannels') or 0))
for i in range(1, N_CH):
    if norm(metas[i].get('modality')) != norm(series_meta.get('modality')):
        reasons.append('チャネル %d のモダリティ（%s）がチャネル 0（%s）と違います' % (i, metas[i].get('modality') or '不明', series_meta.get('modality') or '不明'))
parser = ConfigParser()
parser.read_config(inf_path)
keys = list((parser.get() or {}).keys())
json.dump({
    'name': B['name'],
    'metadata': meta,
    'inferenceConfig': os.path.basename(inf_path),
    'hasDatalist': 'datalist' in keys,
    'license': head(os.path.join(root, 'LICENSE')),
    'dataLicense': head(os.path.join(root, 'docs', 'data_license.txt')),
    'bytes': sum(os.path.getsize(p) for p in glob.glob(os.path.join(root, '**'), recursive=True) if os.path.isfile(p)),
    'monai': monai.__version__,
    'modality': series_meta.get('modality'),
    'channels': N_CH,
    'reasons': reasons,
}, open('outputs/bundle.json', 'w', encoding='utf-8'), ensure_ascii=False)
if reasons:
    raise RuntimeError('not-applicable: ' + ' / '.join(reasons))   # 推論はしない

# Bundle が求める追加のパッケージ（torch・numpy・monai は Colab のものを使う）
for dist, ver in (meta.get('optional_packages_version') or {}).items():
    if dist.lower() in ('torch', 'torchvision', 'numpy', 'monai', 'pytorch') or have(dist):
        continue
    try:
        pip(dist + '==' + str(ver))
    except Exception:
        pip(dist)
import nibabel as nib
stage('packages', 0.35)

# npz（本体が匿名化して作ったもの）→ NIfTI。volume は [z, y, x]、origin/direction は LPS
z = zs[0]
vol, sp, org, dr = z['volume'], z['spacing'], z['origin'], z['direction']
if not (np.all(np.isfinite(sp)) and np.all(np.isfinite(org)) and np.all(np.isfinite(dr))):
    raise RuntimeError('no-geometry: このシリーズには患者座標（間隔・位置・向き）がありません')
nz, ny, nx = vol.shape
lps = np.eye(4)
lps[:3, 0] = dr[0] * sp[2]
lps[:3, 1] = dr[1] * sp[1]
lps[:3, 2] = dr[2] * sp[0]
lps[:3, 3] = org
ras = np.diag([-1.0, -1.0, 1.0, 1.0]) @ lps   # NIfTI は RAS
work = os.path.abspath('work')
os.makedirs(os.path.join(work, 'in'), exist_ok=True)
out_dir = os.path.join(work, 'out')
img = nib.Nifti1Image(np.ascontiguousarray(vol.transpose(2, 1, 0)), ras)
img.set_qform(ras, 1)
img.set_sform(ras, 1)
img.header.set_xyzt_units('mm')
if ORIENT:
    img = reorient(img, ORIENT)
image_path = os.path.join(work, 'in', 'image.nii.gz')
nib.save(img, image_path)
image_paths = [image_path]
for i in range(1, N_CH):
    zi = zs[i]
    same = (zi['volume'].shape == vol.shape and np.allclose(zi['spacing'], sp, atol=1e-3)
            and np.allclose(zi['origin'], org, atol=1e-2) and np.allclose(zi['direction'], dr, atol=1e-4))
    if not same:
        raise RuntimeError('grid-mismatch: チャネル %d の格子（大きさ・間隔・位置・向き）がチャネル 0 と違います。同じ格子のシリーズを選んでください' % i)
    imgi = nib.Nifti1Image(np.ascontiguousarray(zi['volume'].transpose(2, 1, 0)), ras)
    imgi.set_qform(ras, 1)
    imgi.set_sform(ras, 1)
    imgi.header.set_xyzt_units('mm')
    if ORIENT:
        imgi = reorient(imgi, ORIENT)
    pi = os.path.join(work, 'in', 'image_%d.nii.gz' % i)
    nib.save(imgi, pi)
    image_paths.append(pi)
stage('prepared', 0.4)

# 設定が使う画像の読み手に要るパッケージ（metadata の optional_packages_version に書かれていないことがある）
READER_PACKAGES = {'ITKReader': ('itk', 'itk'), 'NrrdReader': ('pynrrd', 'nrrd'), 'PydicomReader': ('pydicom', 'pydicom')}
inf_text = open(inf_path, encoding='utf-8').read()
for reader, (dist, mod) in READER_PACKAGES.items():
    if reader in inf_text and not importable(mod):
        pip(dist)
# datalist の形は Bundle ごとに違う。多くは「パスの一覧」を "$[{'image': i} for i in @datalist]" で包むが、
# DiNTS 系（multi_organ・pancreas）は "@datalist" をそのまま dataset に渡すので {'image': パス} の一覧が要る
cfg0 = parser.get()
kw = dict(config_file=inf_path, meta_file=meta_path, bundle_root=root,
          dataset_dir=os.path.join(work, 'in'), output_dir=out_dir)
kw[datalist_key(cfg0)] = datalist_multi(cfg0, image_paths) if N_CH > 1 else datalist_for(cfg0, image_path)
# ラベル番号・点を受けるモデル（vista3d: input_dict、DeepEdit: dataset#data）。点は患者座標（LPS, mm）→ 元の画像の添字
prompt_voxels = None
bundle_patched = []
if ORIENT and (prompt_style(cfg0) or PROMPT.get('labels') or PROMPT.get('points')):
    # 点の添字は元の格子で数える（prompt_inputs）。揃えた画像とは食い違うので、組み合わせは対応していない
    raise RuntimeError('prompt-orientation: 向きを揃えるモデルは、ラベル番号・点を受け取れません')
if prompt_style(cfg0):
    prompt_voxels, prompt_kw = prompt_inputs(cfg0, PROMPT, image_path, lps, (nx, ny, nz))
    kw.update(prompt_kw)
    if prompt_voxels:
        bundle_patched = patch_bundle_code(root)
        if bundle_patched:
            print('compat: patched bundle code', bundle_patched, flush=True)
elif PROMPT.get('labels') or PROMPT.get('points'):
    raise RuntimeError('prompt-unsupported: このモデルはラベル番号・点を受け取れません')
logging_conf = os.path.join(root, 'configs', 'logging.conf')
if os.path.isfile(logging_conf):
    kw['logging_file'] = logging_conf
kw.update(OVR)
# GPU のメモリが足りない見込みなら softmax を省く（argmax の前なので、ラベルは変わらない）。分からないことがあれば何もしない
MEMORY_MODE = None
try:
    import torch
    sm_path = softmax_override_path(cfg0)
    pred_def = ((meta.get('network_data_format') or {}).get('outputs') or {}).get('pred') or {}
    channels = pred_def.get('num_channels') or len(pred_def.get('channel_def') or {})
    if torch.cuda.is_available() and sm_path and channels:
        import copy
        probe_mem = ConfigParser(copy.deepcopy(parser.get()))
        probe_mem.update(pairs=dict(OVR))
        pixdim = probe_mem.get_parsed_content('pixdim', instantiate=False)
        extent = float(np.prod(np.asarray(vol.shape, dtype=float) * np.asarray(sp, dtype=float)))
        est = estimate_output_bytes(extent, pixdim, channels)
        free_b, total_b = torch.cuda.mem_get_info()
        if plan_memory(est, free_b) == 'no-softmax':
            kw[sm_path] = False
            MEMORY_MODE = {'mode': 'no-softmax', 'estimatedGiB': round(est / GIB, 2), 'gpuFreeGiB': round(free_b / GIB, 2),
                           'gpuTotalGiB': round(total_b / GIB, 2)}
            print('memory: GPU のメモリが足りない見込み（出力の見積り %.2f GiB・空き %.2f GiB）。softmax を省きます' % (est / GIB, free_b / GIB), flush=True)
except Exception as e:
    print('memory-plan skipped:', type(e).__name__, str(e)[:200], flush=True)
# 上書きが設定のどこに効くかを記録する（参照している設定の解決後の値）。結果の画面と検証でこの値を見る
effective = {}
effective_error = None
if OVR:
    try:
        import copy
        probe = ConfigParser(copy.deepcopy(parser.get()))
        probe.update(pairs=dict(OVR))
        for ck, cv in list((probe.get() or {}).items()):
            if ck not in OVR and any('@' + ok in json.dumps(cv, default=str) for ok in OVR):
                effective[ck] = json.loads(json.dumps(probe.get_parsed_content(ck, instantiate=False), default=str))
    except Exception as e:
        effective_error = type(e).__name__ + ': ' + str(e)[:300]
# 互換の手当て: 今の MONAI が受け付けない引数を外した設定を書いて、それで走らせる
config = parser.get()
dropped = drop_unknown_args(config)
if dropped:
    print('compat: dropped', dropped, flush=True)
    patched = os.path.join(work, 'inference.patched.json')
    json.dump(config, open(patched, 'w', encoding='utf-8'))
    kw['config_file'] = patched
kw['run_id'] = run_id_of(config)
# 推論は新しい Python のプロセスで走らせる。monai は import の時点で ignite・itk などの有無を覚えるので、
# この kernel で入れたパッケージが効くように（この kernel は Bundle の取得と判定にだけ monai を使う）
RUNNER = INTENSITY_INVERSE_SRC + '''
import json, sys
kw = json.load(open(sys.argv[1], encoding='utf-8'))
# Bundle 自身の scripts/（vista3d の Vista3dInferer など）を import できるように、Bundle の置き場を先頭に足す
sys.path.insert(0, kw['bundle_root'])
try:
    import torch
    cuda = torch.cuda.is_available()
except Exception:
    cuda = False
if cuda:
    torch.cuda.reset_peak_memory_stats()
from monai.bundle import run
neutralized = neutralize_intensity_inverse()
if neutralized:
    print('compat: neutralized intensity inverse', neutralized, flush=True)
run(**kw)
json.dump({'peakMiB': round(torch.cuda.max_memory_allocated() / 1048576) if cuda else None, 'intensityInverse': neutralized}, open(sys.argv[2], 'w'))
'''
kw_path = os.path.join(work, 'run-args.json')
peak_path = os.path.join(work, 'run-peak.json')
json.dump(kw, open(kw_path, 'w', encoding='utf-8'))
proc = subprocess.run([sys.executable, '-c', RUNNER, kw_path, peak_path], capture_output=True, text=True)
if proc.stdout:
    print(proc.stdout[-4000:], flush=True)
if proc.returncode != 0:
    tail = (proc.stderr or '').strip().splitlines()[-30:]
    print('\n'.join(tail), file=sys.stderr, flush=True)
    raise RuntimeError('bundle-run-failed: ' + root_cause(proc.stderr)[:500])
run_peak = json.load(open(peak_path)) if os.path.isfile(peak_path) else {}
stage('inferred', 0.85)

outs = sorted(glob.glob(os.path.join(out_dir, '**', '*.nii*'), recursive=True))
if not outs:
    raise RuntimeError('no-output: output_dir に NIfTI が出ませんでした（datalist / output_dir の上書きに対応していない Bundle かもしれません）')
o = nib.load(outs[0])
lab = np.asanyarray(o.dataobj)
while lab.ndim > 3 and lab.shape[-1] == 1:
    lab = lab[..., 0]
if lab.ndim == 4:
    lab = np.argmax(lab, axis=-1)   # チャネルごとの確率・one-hot
if lab.ndim != 3:
    raise RuntimeError('unexpected-output-shape: ' + str(lab.shape))
check_label_values(lab, ((meta.get('network_data_format') or {}).get('outputs') or {}).get('pred', {}).get('channel_def'))
lab = np.rint(lab).astype(np.int32)

# 出力の格子 → 入力の格子（同じなら写すだけ。違えば最近傍で取り直す）
lab, resampled = to_input_grid(lab, o.affine, ras, nx, ny, nz)
# 入力が背景（値 0）の画素のラベルを消す。ラベルの集計・保存・本体への返却はこの後の結果になる
masked_background = 0
if BG:
    lab, masked_background = mask_background(lab, vol.transpose(2, 1, 0), BG)
# vista3d は、点の窓の外（推論していない所）を 255 で返す。臓器ではないので、背景（0）にして数だけ別に返す
not_inferred = 0
if prompt_voxels:
    channel_def = ((meta.get('network_data_format') or {}).get('outputs') or {}).get('pred', {}).get('channel_def') or {}
    if '255' not in channel_def:
        mask = lab == 255
        not_inferred = int(mask.sum())
        lab[mask] = 0
zyx = np.ascontiguousarray(lab.transpose(2, 1, 0))
dtype = np.uint8 if zyx.max() < 256 else np.uint16
np.save('outputs/labels.npy', zyx.astype(dtype))
values, counts = np.unique(zyx, return_counts=True)
stage('done', 1.0)
json.dump({
    'name': B['name'],
    'version': meta.get('version'),
    'channelDef': ((meta.get('network_data_format') or {}).get('outputs') or {}).get('pred', {}).get('channel_def'),
    'labels': {str(int(v)): int(c) for v, c in zip(values, counts)},
    'shape': [int(nz), int(ny), int(nx)],
    'geometry': {'spacing': sp.tolist(), 'origin': org.tolist(), 'direction': dr.tolist()},
    'outputFile': os.path.relpath(outs[0], work),
    'resampled': bool(resampled),
    'reoriented': ORIENT,
    'maskedBackground': masked_background if BG else None,
    'overrides': OVR,
    'memoryMode': MEMORY_MODE,
    'prompt': {'labels': PROMPT.get('labels') or [], 'points': prompt_voxels},
    'bundleCodePatched': bundle_patched,
    'notInferredVoxels': not_inferred,
    'effective': effective,
    'effectiveError': effective_error,
    'outputSpacing': [round(float(z), 4) for z in o.header.get_zooms()[:3]],
    'compat': dropped,
    'intensityInverse': run_peak.get('intensityInverse'),
    'runId': kw['run_id'],
    'stages': STAGES,
    'gpu': ({**gpu(), 'peakMiB': run_peak.get('peakMiB')} if gpu() else None),
    'monai': monai.__version__,
}, open('outputs/labels.json', 'w', encoding='utf-8'), ensure_ascii=False)
`;

/**
 * Bundle が `displayable_configs` で公開した設定を、画面の部品に直す。キーは inference.json の
 * 「displayable_configs#名前」（他の設定がこの形で参照する）。範囲は metadata に無いので持たない。
 * @param {Record<string, unknown> | null | undefined} displayable
 * @returns {{ key: string, name: string, kind: "bool" | "int" | "number" | "text", def: unknown }[]}
 */
export function settingFields(displayable) {
  if (!displayable || typeof displayable !== "object") return [];
  return Object.entries(displayable).map(([name, def]) => ({
    key: `displayable_configs#${name}`,
    name,
    def,
    kind: typeof def === "boolean" ? "bool" : typeof def === "number" ? (Number.isInteger(def) ? "int" : "number") : "text",
  }));
}

/**
 * 画面の入力値から、計算機へ渡す上書きを作る。既定と同じ値は渡さない（確かめた既定の経路を変えない）。
 * 数として読めない値は理由つきで返す（0 や空で埋めない）。
 * @param {ReturnType<typeof settingFields>} fields
 * @param {Record<string, unknown>} values 名前 → 入力値（bool は真偽、他は文字列でも可）
 * @returns {{ ok: true, overrides: Record<string, unknown> } | { ok: false, error: string }}
 */
export function settingOverrides(fields, values) {
  const overrides = {};
  for (const f of fields) {
    if (!(f.name in values)) continue;
    let v = values[f.name];
    if (f.kind === "bool") {
      if (typeof v !== "boolean") return { ok: false, error: `${f.name}: 真偽で指定してください` };
    } else if (f.kind === "int" || f.kind === "number") {
      if (typeof v === "string" && v.trim() === "") return { ok: false, error: `${f.name}: 値が空です` };
      v = typeof v === "number" ? v : Number(v);
      if (!Number.isFinite(v)) return { ok: false, error: `${f.name}: 数で指定してください` };
      if (f.kind === "int" && !Number.isInteger(v)) return { ok: false, error: `${f.name}: 整数で指定してください` };
    } else {
      v = String(v);
    }
    if (v !== f.def) overrides[f.key] = v;
  }
  return { ok: true, overrides };
}

/**
 * 計算機へ送るコード。設定は JSON 文字列として埋め込む（JSON の文字列リテラルは Python でもそのまま読める）。
 * @param {{ name: string, version?: string | null }} bundle
 * @param {Record<string, unknown>} [overrides] Bundle の設定の上書き（例: wholeBody の highres）
 * @param {number} [channels] 重ねるシリーズの数（inputs/0.npz … の本数。1〜8）
 * @param {{ labels: number[], points: { lps: number[], role: string }[] } | null} [prompt] ラベル番号と点（vista3d・deepedit）
 */
/** 事前チェックが見る、非 Colab で要るもの（配布名・import 名）。Bundle ごとの追加パッケージは、Bundle を取ってから分かる */
export const PROBE_PACKAGES = [["torch", "torch"], ["numpy", "numpy"], ["monai", "monai"], ["pytorch-ignite", "ignite"], ["nibabel", "nibabel"]];

/** 画像を送らない事前チェック。Colab なら何も確かめず通す（Colab は本処理が自分で入れる）。何も入れない・書き換えない */
export const PY_PROBE = String.raw`
NEED = json.loads(GRAPHY['need'])
os.makedirs('outputs', exist_ok=True)


def version_of(dist):
    try:
        return _md.version(dist)
    except _md.PackageNotFoundError:
        return None


out = {'colab': COLAB, 'python': sys.executable, 'pyVersion': sys.version.split()[0], 'need': [d for d, _ in NEED],
       'installed': {}, 'problem': None, 'torchError': None, 'cuda': None}
if not COLAB:
    out['installed'] = {d: (version_of(d) if importable(m) else None) for d, m in NEED}
    missing = [d for d, v in out['installed'].items() if v is None]
    if missing:
        out['problem'] = 'missing-packages: ' + ' '.join(missing)
    elif out['installed']['torch']:
        try:
            import torch
            out['cuda'] = bool(torch.cuda.is_available())
        except Exception as e:
            out['torchError'] = type(e).__name__ + ': ' + str(e)[:200]
            out['problem'] = 'broken-package: torch を読み込めません（' + out['torchError'] + '）。入れ直してください'
json.dump(out, open('outputs/env.json', 'w', encoding='utf-8'), ensure_ascii=False)
print('__progress__', 1.0, 'done', flush=True)
`;

/** 事前チェックのコード（画像は送らない）。差し込むのは見るパッケージの表だけ。 */
export function buildProbeScript() {
  const cfg = JSON.stringify({ need: JSON.stringify(PROBE_PACKAGES) });
  return `GRAPHY = __import__('json').loads(${JSON.stringify(cfg)})\n` + PY_ENV + PY_PROBE;
}

/**
 * 足りないものを入れる pip のコマンド。計算機が実際に使う Python（sys.executable）を名指しする
 * （Windows では python と py が別物のことがある）。空白などを含むパスは引用符で囲む。
 */
export function installCommand(python, names) {
  if (!names.length) return null;
  const exe = /^[\w./:\\-]+$/.test(python) ? python : `"${python}"`;
  return `${exe} -m pip install ${names.join(" ")}`;
}

/** 本処理が「名前|Python」で返した missing-packages を読む。違う形なら null */
export function missingPackages(errorValue) {
  const m = /^missing-packages: ([^|]+)\|(.+)$/s.exec(String(errorValue ?? ""));
  return m ? { names: m[1].trim().split(/\s+/), python: m[2].trim() } : null;
}

export function buildScript(bundle, overrides = {}, channels = 1, prompt = null) {
  if (!NAME_RE.test(bundle.name)) throw new Error("bad-bundle-name");
  if (!Number.isInteger(channels) || channels < 1 || channels > 8) throw new Error("bad-channels");
  const short = bundle.name.split("/").pop();
  const orientation = Object.hasOwn(INPUT_ORIENTATION, short) ? INPUT_ORIENTATION[short] : undefined;
  const background = Object.hasOwn(BACKGROUND_FROM_INPUT, short) ? BACKGROUND_FROM_INPUT[short] : undefined;
  const cfg = JSON.stringify({ bundle: { name: bundle.name, version: bundle.version ?? null }, overrides, channels, prompt, guidanceChannels: PROMPTS[bundle.name.split("/").pop()]?.guidanceChannels ?? 0, ...(orientation ? { orientation } : {}), ...(background ? { background } : {}) });
  return `GRAPHY = __import__('json').loads(${JSON.stringify(cfg)})\n` + PY;
}

export function validBundleName(name) {
  return NAME_RE.test(name);
}

/**
 * 「最新に更新」で計算機に送るコード（画像は送らない）。Model Zoo の model_info.json と各 Bundle の configs/ を取り、
 * 生のまま outputs/zoo.json に書く（一覧への変換は zooEntry。生成スクリプトと同じ関数）。
 */
export const REFRESH_PY = String.raw`
import json, re, urllib.request
from concurrent.futures import ThreadPoolExecutor

RAW = 'https://raw.githubusercontent.com/Project-MONAI/model-zoo/dev/models'


def get(url):
    try:
        with urllib.request.urlopen(url, timeout=60) as r:
            return json.loads(r.read().decode('utf-8'))
    except Exception:
        return None


info = get(RAW + '/model_info.json')
if not info:
    raise RuntimeError('zoo-fetch-failed: model_info.json を取得できませんでした')
versions = {}
for key in info:
    m = re.match(r'^(.*)_v(\d+\.\d+\.\d+)$', key)
    if m:
        versions.setdefault(m.group(1), []).append(m.group(2))
names = sorted(versions)
with ThreadPoolExecutor(8) as ex:
    metas = list(ex.map(lambda n: get(RAW + '/' + n + '/configs/metadata.json'), names))
    infs = list(ex.map(lambda n: get(RAW + '/' + n + '/configs/inference.json'), names))
json.dump({'entries': [{'name': n, 'versions': versions[n], 'metadata': m, 'inference': i}
                       for n, m, i in zip(names, metas, infs)]},
          open('outputs/zoo.json', 'w', encoding='utf-8'), ensure_ascii=False)
`;

/** 本体がデータを作らなかった理由（よく出るものだけ）。 */
const REFUSALS = {
  "npz-duplicate-positions": "同じ位置のスライスが 2 枚以上あります（撮影が 2 回ぶん混ざったシリーズなど）。1 回ぶんだけのシリーズで試してください",
  "npz-uneven-spacing": "スライスの間隔が揃っていません（欠けたスライスがある）",
  "npz-mixed-geometry": "向きや大きさの違う画像が混ざっています",
  "npz-too-large": "シリーズが大きすぎます",
  "permission-denied": "このプラグインに外部の計算機を使う許可がありません",
  "no-endpoint": "環境設定 ＞ 外部の計算機 で計算機を登録してください",
  "colab-signin-required": "環境設定 ＞ 外部の計算機 で Google にログインしてください（ログインすると Colab の GPU T4 が自動で登録されます）",
  "t4-not-available": "いまのプランでは Colab の GPU T4 が使えません。環境設定 ＞ 外部の計算機 で別の種類を登録してください",
  "colab-not-configured": "このアプリには Colab に接続するための設定が入っていません。Jupyter Server を登録してください",
};
export const explain = (code) => (code && REFUSALS[code] ? `${REFUSALS[code]}（${code}）` : String(code));

/** GPU のメモリ不足で落ちたとき、続けて出す案内（原因の行は errorValue にそのまま入っている）。 */
export const gpuMemoryHint = (errorValue) =>
  /OutOfMemoryError|CUDA out of memory/.test(String(errorValue ?? ""))
    ? "。GPU のメモリが足りませんでした。画像の枚数を絞るか、より大きい GPU（Colab の A100 など）で試してください"
    : "";

/** 低メモリ方式（softmax を省いた）で処理したときに、完了の表示へ足す 1 行。 */
export const memoryModeNote = "。GPU のメモリが足りない見込みだったため、確率への変換（softmax）を省いて処理しました（ラベルは変わりません）";

// ---------------------------------------------------------------------------
// 純関数（node --test で試す）
// ---------------------------------------------------------------------------

/**
 * numpy の .npy（v1/v2・C 順）を読む。対応は u1/u2/i4/f4。
 * @param {Uint8Array} bytes
 */
export function parseNpy(bytes) {
  const magic = [0x93, 0x4e, 0x55, 0x4d, 0x50, 0x59];
  if (bytes.length < 10 || magic.some((b, i) => bytes[i] !== b)) throw new Error("npy-magic");
  const major = bytes[6];
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const hlen = major === 1 ? dv.getUint16(8, true) : dv.getUint32(8, true);
  const hstart = major === 1 ? 10 : 12;
  const header = new TextDecoder("latin1").decode(bytes.subarray(hstart, hstart + hlen));
  const descr = /'descr':\s*'([^']+)'/.exec(header)?.[1];
  const fortran = /'fortran_order':\s*True/.test(header);
  const shape = (/'shape':\s*\(([^)]*)\)/.exec(header)?.[1] ?? "")
    .split(",").map((s) => s.trim()).filter(Boolean).map(Number);
  if (fortran) throw new Error("npy-fortran-order");
  const n = shape.reduce((a, b) => a * b, 1);
  const off = hstart + hlen;
  const body = bytes.slice(off); // 揃った位置から読むために複写する
  /** @type {Record<string, (b: ArrayBuffer) => ArrayLike<number>>} */
  const make = {
    "|u1": (b) => new Uint8Array(b, 0, n),
    "<u1": (b) => new Uint8Array(b, 0, n),
    "<u2": (b) => new Uint16Array(b, 0, n),
    "<i4": (b) => new Int32Array(b, 0, n),
    "<f4": (b) => new Float32Array(b, 0, n),
  };
  if (!descr || !make[descr]) throw new Error("npy-dtype " + descr);
  return { dtype: descr, shape, data: make[descr](body.buffer) };
}

const normModality = (m) => {
  const u = String(m ?? "").toUpperCase();
  return u === "MRI" ? "MR" : u;
};

/**
 * Bundle の network_data_format から、表示中のシリーズに使えるかを判定する。
 * 止めるのは明らかに合わないときだけ（メタデータは作者の自己申告なので、細かい判定はしない）。
 * @param {any} meta metadata.json
 * @param {{ modality: string, channels?: number }} target channels は重ねるシリーズの数（既定 1）
 * @returns {{ ok: boolean, reasons: string[], warnings: string[], labels: Array<{ value: number, name: string }> }}
 */
export function judge(meta, target) {
  const channels = Number(target.channels ?? 1);
  const guidance = Number(target.guidanceChannels ?? 0);
  const reasons = [];
  const warnings = [];
  const fmt = meta && meta.network_data_format;
  const inputs = (fmt && fmt.inputs) || {};
  const outputs = (fmt && fmt.outputs) || {};
  const inKeys = Object.keys(inputs);
  const outKeys = Object.keys(outputs);
  if (!fmt || inKeys.length === 0 || outKeys.length === 0) {
    reasons.push("入力・出力の形式（network_data_format）が書かれていないので、セグメンテーションのモデルと確認できません");
  }
  if (inKeys.length > 1) reasons.push(`入力が ${inKeys.length} つ要るモデルです（${inKeys.join("・")}）。1 シリーズでは動かせません`);
  const image = inputs.image ?? inputs[inKeys[0]];
  if (image) {
    const ch = Number(image.num_channels ?? 1);
    if (ch - guidance !== channels) reasons.push(`入力のチャネル数が ${ch - guidance} です（選ばれたシリーズは ${channels} 本）。チャネルの数だけシリーズを選んでください`);
    const want = String(image.modality ?? "")
      .split(/[\/,\s]+/).map(normModality).filter(Boolean);
    const have = normModality(target.modality);
    if (want.length > 0 && !want.includes(have)) reasons.push(`このモデルは ${want.join("・")} 用です（表示中は ${have || "不明"}）`);
    // HU の規則はモダリティが書かれていないときだけ（MR なのに hounsfield と書いた Bundle がある）
    if (want.length === 0 && String(image.format ?? "").toLowerCase() === "hounsfield" && have !== "CT") {
      reasons.push("入力は CT の HU 値を前提にしています");
    }
  }
  const pred = outputs.pred ?? outputs[outKeys[0]];
  if (pred && !["segmentation", "labels", "label"].includes(String(pred.format ?? "").toLowerCase())) {
    reasons.push(`出力が「${pred.format}」です。このサンプルはセグメンテーションだけを扱います`);
  }
  const labels = [];
  const def = pred && pred.channel_def;
  if (def && typeof def === "object") {
    for (const [k, v] of Object.entries(def)) {
      const value = Number(k);
      if (Number.isInteger(value) && value > 0) labels.push({ value, name: String(v) });
    }
  } else {
    warnings.push("ラベル名（channel_def）が書かれていません。番号で表示します");
  }
  labels.sort((a, b) => a.value - b.value);
  return { ok: reasons.length === 0, reasons, warnings, labels };
}

/**
 * 計算機から返ったラベル（npz と同じ格子 [z, y, x]）のスライスを、loadVolume の格子のスライスへ対応づける。
 * 患者座標で照らし合わせる（並び順の違いに強く、1 枚ずれていれば必ず止まる）。
 * @param {{ spacing: number[], origin: number[], direction: number[][] }} g  labels.json の geometry
 * @param {[number, number, number]} shapeZyx
 * @param {{ dims: [number, number, number], worldToIndex: number[] }} vol
 * @returns {{ ok: true, kMap: Int32Array } | { ok: false, error: string }}
 */
export function mapSlices(g, shapeZyx, vol) {
  const [nz, ny, nx] = shapeZyx;
  const [vx, vy, vz] = vol.dims;
  if (nx !== vx || ny !== vy || nz !== vz) return { ok: false, error: `grid-mismatch: ${nx}x${ny}x${nz} vs ${vx}x${vy}x${vz}` };
  const [dz, dy, dx] = g.spacing;
  const w2i = vol.worldToIndex;
  const toIndex = (p) => [0, 1, 2].map((r) => w2i[r * 4] * p[0] + w2i[r * 4 + 1] * p[1] + w2i[r * 4 + 2] * p[2] + w2i[r * 4 + 3]);
  const world = (i, j, k) => [0, 1, 2].map((a) =>
    g.origin[a] + i * dx * g.direction[0][a] + j * dy * g.direction[1][a] + k * dz * g.direction[2][a]);
  const kMap = new Int32Array(nz);
  const seen = new Uint8Array(nz);
  for (let k = 0; k < nz; k++) {
    const c0 = toIndex(world(0, 0, k));
    const ci = toIndex(world(nx - 1, 0, k));
    const cj = toIndex(world(0, ny - 1, k));
    const kk = Math.round(c0[2]);
    const tol = 0.25;
    const okPlane = Math.abs(c0[0]) < tol && Math.abs(c0[1]) < tol &&
      Math.abs(ci[0] - (nx - 1)) < tol && Math.abs(ci[1]) < tol &&
      Math.abs(cj[0]) < tol && Math.abs(cj[1] - (ny - 1)) < tol;
    if (!okPlane || Math.abs(c0[2] - kk) > tol || kk < 0 || kk >= nz || seen[kk]) {
      return { ok: false, error: `grid-mismatch at slice ${k}` };
    }
    seen[kk] = 1;
    kMap[k] = kk;
  }
  return { ok: true, kMap };
}

/**
 * 計算機から返ったラベル（npz の並び）を、`loadVolume` の並びの 1 本の volume に写す（同じ型のまま）。
 * 保存（H64）も表示（H65）もこの 1 本を渡す（ラベルごとに volume 大の配列を作らない）。
 * @param {Uint8Array | Uint16Array} labels [z, y, x]
 * @param {Int32Array} kMap  npz の k → 本体の k
 * @param {number} nxy  1 スライスの画素数
 */
export function reorderLabels(labels, kMap, nxy) {
  const out = new /** @type {any} */ (labels.constructor)(labels.length);
  for (let k = 0; k < kMap.length; k++) {
    out.set(labels.subarray(k * nxy, (k + 1) * nxy), kMap[k] * nxy);
  }
  return out;
}

/**
 * ラベルの表（H64・H65 に渡す形）。名前は Bundle の channel_def、無ければ番号。
 * @param {number[]} values
 * @param {Map<number, string>} names
 * @param {string} description
 */
export function labelTable(values, names, description) {
  return values.map((v) => ({ value: v, label: names.get(v) ?? `label ${v}`, color: colorFor(v), description }));
}

/** ラベル番号ごとに見分けやすい色（黄金角で色相を回す）。 */
export function colorFor(value) {
  const h = (value * 137.508) % 360;
  const s = 0.75, l = 0.55;
  const f = (n) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return /** @type {[number, number, number]} */ ([f(0), f(8), f(4)]);
}

// ---------------------------------------------------------------------------
// AI アシスタント向けのツール（plugin.json の aiTools）。画面（activate）とは独立で、同じ純関数を使う。
//   segment_models … 使えるモデルと、指定できる臓器名（読み取り）
//   segment_run    … 臓器名で分割して ROI マネージャへ出す（外部の計算機へ送る。同意は本体が毎回取る）
//   segment_undo   … このプラグインが出した結果を消す
// 保存（SEG）はしない。保存は利用者が画面の「SEG で保存」を押す。
// ---------------------------------------------------------------------------

/** 臓器名（日本語）→ ラベル名に含まれる英語の語幹。Bundle の channel_def（snake_case の英語）に当てる。 */
export const ORGAN_ALIASES = {
  肝臓: ["liver"], 脾臓: ["spleen"],
  // "kideny" は swin_unetr_btcv_segmentation の channel_def の綴り（Bundle 側の誤記）
  腎臓: ["kidney", "kideny"], 膵臓: ["pancreas"], 胆嚢: ["gallbladder"], 胃: ["stomach"],
  大動脈: ["aorta"], 下大静脈: ["inferior_vena_cava", "ivc"], 門脈: ["portal_vein", "portal_and_splenic"], 副腎: ["adrenal"], 肺: ["lung"],
  食道: ["esophagus"], 気管: ["trachea"], 脳: ["brain"], 心臓: ["heart"], 膀胱: ["bladder"], 前立腺: ["prostate"],
  十二指腸: ["duodenum"], 小腸: ["small_bowel"], 大腸: ["colon"], 結腸: ["colon"], 肋骨: ["rib"], 椎体: ["vertebrae"],
  肺動脈: ["pulmonary_artery"], 腸骨: ["iliac"], 大腿骨: ["femur"], 仙骨: ["sacrum"], 胸骨: ["sternum"], 甲状腺: ["thyroid"],
};

const SIDES = [
  [/^(左|left[\s_-]*)/i, "left"],
  [/^(右|right[\s_-]*)/i, "right"],
];

/** AI ツールで使うモデル（Colab で最後まで通した CT の分割）。 */
export const AI_MODELS = [
  "spleen_ct_segmentation", "wholeBody_ct_segmentation", "swin_unetr_btcv_segmentation", "multi_organ_segmentation", "pancreas_ct_dints_segmentation",
];

const labelsOf = (entry) => {
  const def = entry?.ndf?.outputs?.pred?.channel_def;
  return def && typeof def === "object"
    ? Object.entries(def).map(([k, v]) => ({ value: Number(k), name: String(v) })).filter((l) => Number.isInteger(l.value) && l.value > 0)
    : [];
};

/**
 * 臓器名（カンマ・読点区切り）を、そのモデルのラベルに当てる。左右は「左」「右」「left」「right」で絞る。
 * 別名表に無い語は、英語のラベル名への部分一致（3 文字以上）で探す（ラベル名は小文字にして空白を _ にそろえる）。1 つでも当たらなければ ok:false（送る前に止める）。
 * @param {any} entry ZOO の 1 行
 * @param {string} text
 * @returns {{ ok: true, labels: Array<{ value: number, name: string }>, terms: string[] } | { ok: false, error: string, missing: string[], available: string[] }}
 */
export function resolveOrgans(entry, text) {
  const all = labelsOf(entry);
  const terms = String(text ?? "").split(/[,、，;\n]/).map((s) => s.trim()).filter(Boolean);
  const available = all.map((l) => l.name);
  if (terms.length === 0 || terms.length > 8) return { ok: false, error: terms.length === 0 ? "no-organs" : "too-many-organs", missing: [], available };
  const picked = new Map();
  const missing = [];
  for (const term of terms) {
    let rest = term;
    let side = null;
    for (const [re, s] of SIDES) {
      if (re.test(rest)) { side = s; rest = rest.replace(re, "").trim(); break; }
    }
    const stems = ORGAN_ALIASES[rest] ?? (rest.length >= 3 ? [rest.toLowerCase().replace(/[\s-]+/g, "_")] : []);
    const hits = all.filter((l) => {
      const n = l.name.toLowerCase().replace(/[\s-]+/g, "_");
      return stems.some((s) => n.includes(s)) && (!side || n.split("_").includes(side));
    });
    if (hits.length === 0) missing.push(term);
    for (const h of hits) picked.set(h.value, h);
  }
  if (missing.length) return { ok: false, error: "organ-not-found", missing, available };
  return { ok: true, labels: [...picked.values()].sort((a, b) => a.value - b.value), terms };
}

/**
 * 使うモデルを決める。`model` の指定があればそれだけ、無ければ全部の臓器が解決できる中でラベル数が最少のもの。
 * @param {any[]} entries ZOO.entries
 * @param {string} organs
 * @param {string} [model]
 */
export function pickModel(entries, organs, model) {
  const names = model ? [model] : AI_MODELS;
  if (model && !AI_MODELS.includes(model)) return { ok: false, error: "unknown-model" };
  const found = names.map((n) => entries.find((e) => e.name === n)).filter(Boolean);
  if (found.length === 0) return { ok: false, error: "no-model" };
  const tried = found.map((entry) => ({ entry, r: resolveOrgans(entry, organs) }));
  const good = tried.filter((t) => t.r.ok).sort((a, b) => labelsOf(a.entry).length - labelsOf(b.entry).length);
  if (good.length) return { ok: true, entry: good[0].entry, resolved: /** @type {any} */ (good[0].r) };
  // 1 つのモデルでは足りない: 語ごとに、どのモデルでも当たらないもの（＝名前が違う）と、当たるが別々のモデルになるものを分ける
  const terms = String(organs ?? "").split(/[,、，;\n]/).map((s) => s.trim()).filter(Boolean);
  const nowhere = terms.filter((term) => !found.some((e) => resolveOrgans(e, term).ok));
  if (nowhere.length) return { ok: false, error: "organ-not-found", missing: nowhere, available: Object.keys(ORGAN_ALIASES) };
  if (terms.length > 8 || terms.length === 0) return { ok: false, error: terms.length === 0 ? "no-organs" : "too-many-organs" };
  return { ok: false, error: "no-single-model", hint: "これらの臓器を 1 つで分割できるモデルがありません。臓器ごとに分けて実行してください" };
}

/** 指定したラベルだけを残した volume（他は 0）と、ラベルごとのボクセル数。 */
export function keepLabels(data, values) {
  const want = new Set(values);
  const out = new /** @type {any} */ (data.constructor)(data.length);
  const counts = Object.fromEntries(values.map((v) => [v, 0]));
  for (let i = 0; i < data.length; i++) {
    const v = data[i];
    if (v !== 0 && want.has(v)) { out[i] = v; counts[v]++; }
  }
  return { data: out, counts };
}

/** ボクセル数 × ボクセル体積（mm³）→ mL。 */
export const volumeMl = (voxels, spacing) => (voxels * spacing[0] * spacing[1] * spacing[2]) / 1000;

const NOTE = "研究用。診断には使わない。結果は必ず画像で確かめてから使う。";
/** このプラグインが出した Mask（segmentationId）。segment_undo が消す。 */
let shownIds = [];

/** 使えるモデルと指定できる臓器名。AI ツールの結果は入れ子の深さ 3 までなので、臓器名は 1 本の文字列にする。 */
export function segmentModels(entries = ZOO.entries) {
  const out = AI_MODELS.map((n) => entries.find((e) => e.name === n)).filter(Boolean)
    .map((e) => ({ model: e.name, modality: "CT", organs: labelsOf(e).map((l) => l.name).join(", "), labelCount: labelsOf(e).length }));
  return { ok: true, models: out, ja: Object.keys(ORGAN_ALIASES), note: NOTE };
}

/**
 * 分割を実行する。取り消し・失敗は理由コードだけを返し、何も表示しない。
 * @param {any} host
 * @param {{ organs?: string, model?: string }} args
 * @param {{ entries?: any[], onProgress?: (p: number, m?: string) => void }} [o]
 */
export async function segmentRun(host, args, o = {}) {
  const entries = o.entries ?? ZOO.entries;
  const target = (host.getTargets?.() ?? []).find((t) => t.kind === "image");
  if (!target) return { ok: false, error: "no-image" };
  const picked = pickModel(entries, String(args.organs ?? ""), args.model);
  if (!picked.ok) return picked;
  const { entry, resolved } = /** @type {any} */ (picked);
  const cls = classify(entry, normModality(target.modality));
  if (cls.kind === "stopped") return { ok: false, error: "model-not-applicable", model: entry.name, reasons: cls.reasons.slice(0, 2) };
  const want = resolved.labels;
  const r = await host.compute.runJob({
    inputs: [{ studyUid: target.studyUid, seriesUid: target.seriesUid, format: "npz" }],
    script: buildScript({ name: entry.name, version: null }, {}, 1, null),
    timeoutSec: 3600,
  }, { onProgress: o.onProgress });
  if (!r.ok) return { ok: false, error: r.cancelled ? "declined" : String(r.error ?? "compute-failed").slice(0, 80) };
  if (r.status !== "ok") {
    const mp = missingPackages(r.errorValue);
    if (mp) return { ok: false, error: "environment-missing", packages: mp.names.slice(0, 8), hint: "プラグインを「解析」メニューから一度開いて、計算機の環境を整えてください" };
    if (/^not-applicable/.test(r.errorValue ?? "")) return { ok: false, error: "model-not-applicable", model: entry.name };
    return { ok: false, error: "compute-failed", detail: String(r.errorName ?? "").slice(0, 60) };
  }
  const [lj, ln] = await Promise.all([r.readFile("labels.json"), r.readFile("labels.npy")]);
  if (!lj || !ln) return { ok: false, error: "no-result" };
  let summary, npy;
  try {
    summary = JSON.parse(new TextDecoder().decode(lj));
    npy = parseNpy(ln);
  } catch {
    return { ok: false, error: "bad-result" };
  }
  const vol = await host.loadVolume({ studyUid: target.studyUid, seriesUid: target.seriesUid });
  if (!vol) return { ok: false, error: "no-volume" };
  const mapped = mapSlices(summary.geometry, /** @type {any} */ (npy.shape), vol);
  if (!mapped.ok) return { ok: false, error: "grid-mismatch" };
  const full = reorderLabels(/** @type {any} */ (npy.data), mapped.kMap, vol.dims[0] * vol.dims[1]);
  const { data, counts } = keepLabels(full, want.map((l) => l.value));
  const present = want.filter((l) => counts[l.value] > 0);
  if (present.length === 0) return { ok: false, error: "nothing-found", model: entry.name, organs: want.map((l) => l.name) };
  const names = new Map(want.map((l) => [l.value, l.name]));
  const shown = await host.showLabelVolume(target.tileId, {
    grid: { dims: vol.dims, ipp: vol.ipp, sliceStep: vol.sliceStep },
    data,
    table: labelTable(present.map((l) => l.value), names, entry.name),
    label: `MONAI ${entry.name}`,
  });
  if (!shown.ok) return { ok: false, error: "show-failed", detail: String(shown.error ?? "").slice(0, 80) };
  shownIds.push(shown.segmentationId);
  return {
    ok: true,
    model: entry.name,
    organs: present.map((l) => ({ name: l.name, voxels: counts[l.value], volumeMl: Math.round(volumeMl(counts[l.value], vol.spacing) * 10) / 10 })),
    notFound: want.filter((l) => counts[l.value] === 0).map((l) => l.name),
    note: NOTE,
  };
}

/** このプラグインが出した Mask を消す。 */
export function segmentUndo(host) {
  if (typeof host.removeLabelVolume !== "function") return { ok: false, error: "unsupported-host" };
  let removed = 0;
  const left = [];
  for (const id of shownIds) {
    if (host.removeLabelVolume(id)) removed++;
    else left.push(id);
  }
  shownIds = left;
  return { ok: true, removed, remaining: left.length };
}

/**
 * 他のプラグイン（AI オーケストレータ）から呼ばれるサービス（plugin.json の services）。契約 `segmentation.organs` 1.0。
 * 結果は {ok, model, modelVersion, organs:[{name,voxels,volumeMl}], notFound:[name]} か {ok:false, error}。
 * 同じ MAJOR（1）の中は項目の追加だけ。項目の削除・意味の変更・必須引数の追加は MAJOR を上げる。
 */
export async function segmentOrgans(host, args, o = {}) {
  const r = await segmentRun(host, args, o);
  if (!r.ok) return r;
  const entry = (o.entries ?? ZOO.entries).find((e) => e.name === r.model);
  return { ...r, modelVersion: entry?.version ?? null, source: "MONAI Model Zoo" };
}

/**
 * 計算機の環境確認（画像は送らない）。契約 `segmentation.organs.probe` 1.0。
 * 結果は {ok:true, ready, missing:[name], python, installCommand} か {ok:false, error}。環境は書き換えない（入れるのは利用者）。
 */
export async function probeEnvironment(host) {
  const r = await host.compute.runJob({ inputs: [], script: buildProbeScript(), timeoutSec: 300 });
  if (!r.ok) return { ok: false, error: r.cancelled ? "declined" : String(r.error ?? "compute-failed").slice(0, 80) };
  if (r.status !== "ok") return { ok: false, error: "compute-failed", detail: `${r.errorName ?? ""}`.slice(0, 60) };
  const raw = await r.readFile("env.json");
  if (!raw) return { ok: false, error: "no-env" };
  let env;
  try {
    env = JSON.parse(new TextDecoder().decode(raw));
  } catch {
    return { ok: false, error: "bad-result" };
  }
  const installed = env && typeof env.installed === "object" && env.installed ? env.installed : {};
  // Colab は環境を本体が整えるので、不足は出さない（installed が空でも「全部不足」にしない）
  const missing = env.colab ? [] : PROBE_PACKAGES.filter(([dist]) => installed[dist] == null).map(([dist]) => dist);
  const python = typeof env.python === "string" ? env.python : "";
  return { ok: true, ready: !env.problem && missing.length === 0, missing, python, installCommand: python ? installCommand(python, missing) : null };
}

export const services = {
  segment_organs: async (args, host) => segmentOrgans(host, args),
  probe: async (args, host) => probeEnvironment(host),
};

export const aiTools = {
  segment_models: async () => segmentModels(),
  segment_run: async (args, host) => segmentRun(host, args),
  segment_undo: async (args, host) => segmentUndo(host),
};

// ---------------------------------------------------------------------------
// 画面
// ---------------------------------------------------------------------------

/** @param {any} host */
export async function activate(host) {
  const target = (host.getTargets?.() ?? []).find((t) => t.kind === "image");
  if (!target) {
    host.notify("MONAI: 画像のタイルを選んでから開いてください");
    return;
  }
  const win = host.openWindow({ title: "MONAI Bundle（外部の計算機）", width: 720, height: 760 });
  const root = win.container;
  root.style.cssText = "font: 13px system-ui, sans-serif; padding: 12px; overflow: auto; display: flex; flex-direction: column; gap: 8px;";
  /** @type {Record<string, any>} */
  const state = (/** @type {any} */ (window).__monaiState = { phase: "idle" });

  const el = (tag, props = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "testid") e.dataset.testid = v;
      else if (k === "style") e.style.cssText = v;
      else e[k] = v;
    }
    for (const c of kids) e.append(c);
    return e;
  };
  const have = normModality(target.modality);
  /** 一覧（同梱のスナップショット。「最新に更新」で置き換わる） */
  let zoo = { entries: ZOO.entries, fetched: ZOO.fetched };
  const entryOf = (name) => zoo.entries.find((e) => e.name === name);
  const picker = el("select", { testid: "monai-bundle", style: "flex: 1; min-width: 0; max-width: 100%" });
  const versionSel = el("select", { testid: "monai-version", title: "Bundle の版（既定は最新）" });
  const refreshBtn = el("button", { textContent: "一覧を更新", testid: "monai-refresh", style: "white-space: nowrap", title: "計算機で Model Zoo の最新の一覧を取得します（画像は送りません）" });
  const listNote = el("div", { testid: "monai-list-note", style: "font-size: 11px; color: #52606d" });
  const group = (label) => el("optgroup", { label });
  const fillPicker = () => {
    const rows = zoo.entries.map((e) => ({ e, c: classify(e, have) }));
    const opt = (e, text, disabled) => el("option", { value: e.name, textContent: text, disabled });
    const mark = (c) => (c.kind === "ran" ? "" : "（未検証）");
    const usable = group("使える");
    const order = (r) => (r.c.kind === "ran" ? RAN.names.indexOf(r.e.name) : 100);
    for (const { e, c } of rows.filter((r) => r.c.kind === "ran" || r.c.kind === "untested").sort((x, y) => order(x) - order(y))) {
      usable.append(opt(e, `${labelOf(e)} — ${e.name}${mark(c)}`, false));
    }
    const stopped = group(`${have || "?"} のこのシリーズには使えない`);
    for (const { e, c } of rows.filter((r) => r.c.kind === "stopped")) {
      stopped.append(opt(e, `${e.name} — ${(c.reasons[0] ?? "").slice(0, 36)}…`, true));
    }
    const prev = picker.value;
    picker.replaceChildren(usable, stopped, el("option", { value: OTHER, textContent: "その他（名前を入れる）" }));
    const first = usable.querySelector("option:not([disabled])");
    picker.value = [...picker.options].some((o) => o.value === prev && !o.disabled) ? prev : (first ? first.value : OTHER);
    const n = usable.children.length;
    listNote.textContent = `Model Zoo ${zoo.entries.length} 本のうち、このシリーズに使えるのは ${n} 本（${zoo.fetched ?? "取得日不明"} 時点）。` +
      `「未検証」は、判定を通っただけで Colab で最後まで通したことはありません。`;
  };
  const fillVersions = () => {
    const e = entryOf(picker.value);
    versionSel.replaceChildren(...(e ? e.versions : []).map((v, i) => el("option", { value: v, textContent: i === 0 ? `${v}（最新）` : v })));
    versionSel.style.display = e ? "" : "none";
  };
  fillPicker();
  fillVersions();
  const settingsBox = el("div", { testid: "monai-settings", style: "display: none; flex-direction: column; gap: 4px; border: 1px solid #ccd; border-radius: 4px; padding: 6px 8px" });
  /** 画面の設定の部品。名前 → 値を読む関数 */
  let settingReaders = {};
  let fields = [];
  const fillSettings = () => {
    fields = settingFields(entryOf(picker.value)?.displayable);
    settingReaders = {};
    settingsBox.style.display = fields.length ? "flex" : "none";
    const rows = [el("div", { style: "font-weight: 600" }, "このモデルの設定（Bundle が公開したもの。範囲は Bundle に書かれていません）")];
    for (const f of fields) {
      const input = f.kind === "bool"
        ? el("input", { type: "checkbox", checked: f.def, testid: `monai-setting-${f.name}` })
        : el("input", { type: "text", value: String(f.def), size: 8, testid: `monai-setting-${f.name}` });
      settingReaders[f.name] = () => (f.kind === "bool" ? input.checked : input.value);
      rows.push(el("label", { style: "display: flex; gap: 8px; align-items: center" }, input, `${f.name}（既定 ${String(f.def)}・範囲不明）`));
    }
    settingsBox.replaceChildren(...rows);
  };
  // 複数チャネルのモデル: チャネルごとにタイル（シリーズ）を選ぶ。並びは Bundle の定義で、取り違えると結果が壊れる
  const channelsBox = el("div", { testid: "monai-channels", style: "display: none; flex-direction: column; gap: 4px; border: 1px solid #ccd; border-radius: 4px; padding: 6px 8px" });
  const channelNote = el("div", { testid: "monai-channels-note", style: "font-size: 11px" });
  /** @type {import("./graphy-plugin").ViewerTarget[]} */
  let tiles = [];
  /** チャネルの数だけの select（チャネル 0 から） */
  let chanSels = [];
  let plan = null;
  /** この実行で、結果を重ねる基準（チャネル 0 のシリーズ） */
  let ref = target;
  const tileLabel = (t) => `${t.seriesLabel}（${t.modality}・${t.sliceCount} 枚）`;
  /** 選ばれたタイル。足りない・重複・モダリティ違いなどの理由も返す */
  const chosenTiles = () => {
    if (!plan) return { tiles: [target], problem: null };
    const picked = chanSels.map((sel) => tiles.find((t) => t.tileId === sel.value) ?? null);
    const missing = picked.map((t, i) => (t ? -1 : i)).filter((i) => i >= 0);
    if (missing.length) return { tiles: picked, problem: `チャネル ${missing.join("・")}（${missing.map((i) => plan.names[i]).join("・")}）のシリーズが未選択です` };
    if (new Set(picked.map((t) => t.seriesUid)).size !== picked.length) return { tiles: picked, problem: "同じシリーズを複数のチャネルに選んでいます" };
    if (new Set(picked.map((t) => normModality(t.modality))).size !== 1) return { tiles: picked, problem: "チャネルのモダリティが揃っていません" };
    if (new Set(picked.map((t) => t.sliceCount)).size !== 1) return { tiles: picked, problem: "チャネルごとの枚数が違います（同じ格子のシリーズが要ります）" };
    return { tiles: picked, problem: null };
  };
  const syncChannelNote = () => {
    const c = chosenTiles();
    channelNote.textContent = c.problem ?? "選択は揃っています。格子（間隔・位置・向き）の一致は、計算機で実行前に確認します。";
    channelNote.style.color = c.problem ? "#8a4b00" : "#1b6e3a";
    runBtn.disabled = state.phase === "running" || !!c.problem;
  };
  const fillChannels = () => {
    plan = channelPlan(entryOf(picker.value));
    channelsBox.style.display = plan ? "flex" : "none";
    chanSels = [];
    if (!plan) { runBtn.disabled = state.phase === "running"; return; }
    const allTargets = host.getTargets?.() ?? [];
    tiles = allTargets.filter((t) => t.kind === "image" && t.patientKey === target.patientKey);
    const rows = [el("div", { style: "font-weight: 600" }, `このモデルは ${plan.n} 本のシリーズを重ねて入力します（並びは ${plan.order === "metadata" ? "Bundle の metadata" : "Bundle の設定（inference.json）"} の定義です）`)];
    plan.names.forEach((nm, i) => {
      const sel = el("select", { testid: `monai-channel-${i}`, style: "flex: 1; min-width: 0" },
        el("option", { value: "", textContent: "— シリーズを選んでください —" }),
        ...tiles.map((t) => el("option", { value: t.tileId, textContent: tileLabel(t) })));
      const hint = tiles.filter((t) => channelNameMatches(t.seriesLabel, nm));
      if (hint.length === 1) sel.value = hint[0].tileId;
      sel.addEventListener("change", syncChannelNote);
      chanSels.push(sel);
      rows.push(el("label", { style: "display: flex; gap: 8px; align-items: center" }, el("span", { style: "width: 6em; font-weight: 600" }, `${i}: ${nm}`), sel));
    });
    const reload = el("button", { textContent: "開いているタイルを読み直す", testid: "monai-channels-reload", style: "align-self: flex-start" });
    reload.addEventListener("click", fillChannels);
    rows.push(channelNote, el("div", { style: "font-size: 11px; color: #52606d" }, `シリーズは、プラグインを開く前に、同じ患者の画像タイルとして開いておいてください（あとから足したタイルは見えません。選べるタイル数は、ビューアのタイル ${allTargets.length} 枚のうち ${tiles.length} 枚）。`), reload);
    channelsBox.replaceChildren(...rows);
    syncChannelNote();
  };
  const nameInput = el("input", { testid: "monai-bundle-name", placeholder: "例: MONAI/spleen_ct_segmentation", style: "flex: 1" });
  const runBtn = el("button", { textContent: "実行", testid: "monai-run" });
  const status = el("div", { testid: "monai-status", style: "color: #52606d; min-height: 1.2em" });
  const envBox = el("div", { testid: "monai-env", style: "display: none; flex-direction: column; gap: 6px; padding: 8px 10px; background: #fdf0e3; border: 1px solid #e0b884; border-radius: 4px; color: #5c3300" });
  const info = el("div", { testid: "monai-info" });
  const preview = el("canvas", { testid: "monai-preview", style: "display: none; max-width: 100%; image-rendering: pixelated; border: 1px solid #ccd" });
  const labelBox = el("div", { testid: "monai-labels", style: "display: flex; flex-wrap: wrap; gap: 4px 12px" });
  const saveBtn = el("button", { textContent: "選んだラベルを SEG で保存", testid: "monai-save", disabled: true });
  const result = el("div", { testid: "monai-result" });
  // ラベル番号と点を渡すモデル（vista3d・DeepEdit）。点は患者座標（LPS, mm）で 1 行 1 点。点 ROI からも読み込める
  const promptBox = el("div", { testid: "monai-prompt", style: "display: none; flex-direction: column; gap: 4px; border: 1px solid #ccd; border-radius: 4px; padding: 6px 8px" });
  const bundleNameNow = () => (picker.value === OTHER ? nameInput.value.trim() : picker.value).split("/").pop();
  let promptLabels = [];
  const pointsArea = el("textarea", { testid: "monai-points", rows: 4, spellcheck: false, placeholder: "x, y, z, positive\n# 患者座標（LPS, mm）。役割は positive か negative", style: "width: 100%; box-sizing: border-box; font-family: monospace; font-size: 12px" });
  const promptNote = el("div", { testid: "monai-prompt-note", style: "font-size: 11px" });
  const labelSel = el("select", { testid: "monai-prompt-label", style: "flex: 1; min-width: 0" });
  const labelAdd = el("button", { textContent: "追加", testid: "monai-prompt-add" });
  const chips = el("div", { testid: "monai-prompt-chips", style: "display: flex; gap: 4px; flex-wrap: wrap" });
  const roiBtn = el("button", { textContent: "点 ROI から読み込む", testid: "monai-points-from-rois", style: "align-self: flex-start" });
  const labelRow = el("div", { style: "display: flex; gap: 6px" }, labelSel, labelAdd);
  /** 画面の入力から（ラベル, 点, 理由）。理由があれば実行を止める */
  const readPrompt = () => {
    const name = bundleNameNow();
    if (!PROMPTS[name]) return { prompt: null, problem: null };
    const parsed = parsePoints(pointsArea.value);
    if (!parsed.ok) return { prompt: null, problem: parsed.error };
    const problem = promptProblem(name, promptLabels, parsed.points);
    return { prompt: problem ? null : buildPrompt(name, promptLabels, parsed.points), problem, count: parsed.points.length };
  };
  const syncPromptNote = () => {
    const r = readPrompt();
    const name = bundleNameNow();
    const auto = name === "vista3d" && !promptLabels.length && !r.count ? "ラベルも点も無いときは、全自動（117 クラス）で走ります。" : "";
    promptNote.textContent = r.problem ? "✕ " + r.problem : `${PROMPTS[name]?.labels ? `ラベル ${promptLabels.length} 個・` : ""}点 ${r.count ?? 0} 個。${auto}`;
    promptNote.style.color = r.problem ? "#b42318" : "#52606d";
    runBtn.disabled = state.phase === "running" || !!r.problem || (!!plan && !!chosenTiles().problem);
  };
  const drawChips = () => {
    chips.replaceChildren(...promptLabels.map((l) => {
      const b = el("button", { textContent: `${l} ${vistaLabelOptions(entryOf(picker.value)).find((o) => o.value === l)?.name ?? ""} ×`, style: "font-size: 11px" });
      b.addEventListener("click", () => { promptLabels = promptLabels.filter((x) => x !== l); drawChips(); syncPromptNote(); });
      return b;
    }));
  };
  const fillPrompt = () => {
    const name = bundleNameNow();
    const spec = PROMPTS[name];
    promptBox.style.display = spec ? "flex" : "none";
    promptLabels = [];
    if (!spec) return;
    labelRow.style.display = spec.labels ? "flex" : "none";
    chips.style.display = spec.labels ? "flex" : "none";
    labelSel.replaceChildren(...vistaLabelOptions(entryOf(picker.value)).map((o) => el("option", { value: String(o.value), textContent: `${o.value} ${o.name}` })));
    drawChips();
    const rows = [el("div", { style: "font-weight: 600" }, spec.labels ? "対象のラベルと点（どちらも空なら全自動）" : "クリック点（陽性は対象の上、陰性は対象でない所）"), labelRow, chips,
      el("div", { style: "font-size: 11px; color: #52606d" }, "点: 1 行 1 点「x, y, z, positive」。患者座標（LPS, mm）です。"), pointsArea, roiBtn, promptNote];
    promptBox.replaceChildren(...rows);
    syncPromptNote();
  };
  labelAdd.addEventListener("click", () => {
    const v = Number(labelSel.value);
    if (v && !promptLabels.includes(v)) promptLabels.push(v);
    drawChips(); syncPromptNote();
  });
  pointsArea.addEventListener("input", syncPromptNote);
  roiBtn.addEventListener("click", async () => {
    const vol = await host.loadVolume({ studyUid: target.studyUid, seriesUid: target.seriesUid });
    if (!vol) { promptNote.textContent = "✕ ボリュームを読めませんでした"; return; }
    const rois = (host.getRois?.() ?? []).filter((r) => r.seriesUid === target.seriesUid && POINT_TOOLS.includes(r.tool) && r.points.length);
    const lines = rois.map((r) => {
      const [x, y, z] = roiToLps(r, vol);
      const role = /^neg/i.test(r.label ?? "") ? "negative" : "positive";
      return `${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}, ${role}`;
    });
    pointsArea.value = [pointsArea.value.trim(), ...lines].filter(Boolean).join("\n");
    syncPromptNote();
    promptNote.textContent += `（点 ROI ${rois.length} 個を読み込みました。ROI のラベルが negative で始まるものは陰性、それ以外は陽性にしています。必要なら書き換えてください）`;
  });
  const otherRow = el("div", { style: "display: none; gap: 6px" }, nameInput);
  root.append(
    el("div", {
      testid: "monai-research-only",
      textContent: "研究用です。診断には使わないでください。結果は必ず画像で確かめてから使ってください。",
      style: "font-size: 12px; color: #8a4b00; background: #fdf0e3; border: 1px solid #e0b884; border-radius: 4px; padding: 4px 8px",
    }),
    el("div", {}, `対象: ${target.seriesLabel}（${target.modality}・${target.sliceCount} 枚）`),
    el("div", { style: "display: flex; gap: 6px" }, picker, versionSel, runBtn),
    otherRow,
    settingsBox,
    channelsBox,
    promptBox,
    el("div", { style: "display: flex; gap: 6px; align-items: center" }, refreshBtn, listNote),
    el("div", { style: "font-size: 11px; color: #52606d" },
      "「実行」で、匿名化したこのシリーズを送り、計算機の上でモデルの説明（metadata.json）を読んで使えるかを判定してから推論します。" +
      "合わなければ推論せずに止まります。ライセンスは結果と一緒に出ます。"),
    status, envBox, info, preview, labelBox, saveBtn, result,
  );
  const syncPicker = () => { otherRow.style.display = picker.value === OTHER ? "flex" : "none"; fillVersions(); fillSettings(); fillChannels(); fillPrompt(); };
  picker.addEventListener("change", syncPicker);
  syncPicker();
  const setStatus = (t) => { status.textContent = t; };
  const onProgress = (p, m) => setStatus(`${Math.round(p * 100)}% ${m ?? ""}`);
  // phase は結果を読み終えてから idle に戻す（外から「終わったか」を見る印）
  const busy = (b) => { state.phase = b ? "running" : "idle"; runBtn.disabled = b || (!b && ((!!plan && !!chosenTiles().problem) || !!readPrompt().problem)); picker.disabled = b; chanSels.forEach((x) => { x.disabled = b; }); versionSel.disabled = b; refreshBtn.disabled = b; settingsBox.querySelectorAll('input').forEach((i) => { i.disabled = b; }); saveBtn.disabled = b || !state.labels; };
  win.setCloseGuard?.(() => (state.phase === "running" ? "計算の途中です。閉じると結果を受け取れません。" : null));
  // 閉じたら、この窓で計算に使った Colab のランタイムを解放するかを聞く（確認は本体が出す）。
  // 解放しても次の「実行」が自動で確保し直す
  win.onClose(async () => {
    if (!state.usedCompute || !host.compute.status) return;
    for (const e of await host.compute.status()) {
      if (e.kind === "colab" && e.runtime?.allocated) {
        state.release = await host.compute.releaseRuntime(e.id, { ask: true });
      }
    }
  });

  /** @param {any} b @param {ReturnType<typeof judge>} v */
  function showInfo(b, v) {
    const m = b.metadata ?? {};
    const img = m.network_data_format?.inputs?.image ?? {};
    const rows = [
      ["名前", `${b.name}（版 ${m.version ?? "?"}）`],
      ["説明", m.description ?? ""],
      ["入力", `${img.modality ?? "?"}・${img.format ?? "?"}・チャネル ${img.num_channels ?? "?"}・${JSON.stringify(img.spatial_shape ?? "?")}`],
      ["出力", `${v.labels.length} ラベル: ${v.labels.slice(0, 12).map((l) => l.name).join("、")}${v.labels.length > 12 ? " …" : ""}`],
      ["著者", [].concat(m.authors ?? []).join(", ")],
      ["権利", m.copyright ?? ""],
      ["ライセンス", (b.license ?? "（LICENSE ファイルなし）").split("\n").find((l) => l.trim()) ?? ""],
      ["学習データの条件", (b.dataLicense ?? "").split("\n").find((l) => l.trim()) ?? "（記載なし）"],
      ["大きさ", `${(b.bytes / 1048576).toFixed(0)} MB・MONAI ${b.monai}`],
    ];
    const table = el("table", { style: "border-collapse: collapse; font-size: 12px" },
      ...rows.map(([k, val]) => el("tr", {},
        el("th", { textContent: k, style: "text-align: left; padding: 2px 8px 2px 0; vertical-align: top; color: #334e68; white-space: nowrap" }),
        el("td", { textContent: val, style: "padding: 2px 0" }))));
    info.replaceChildren(table);
    for (const w of v.warnings) info.append(el("div", { textContent: "⚠ " + w, style: "color: #8a4b00" }));
    // 止めた理由は計算機の上の判定（bundle.json の reasons）を正とする
    for (const r of b.reasons ?? v.reasons) info.append(el("div", { textContent: "✕ " + r, style: "color: #b42318" }));
  }

  refreshBtn.addEventListener("click", async () => {
    busy(true);
    state.usedCompute = true;
    setStatus("Model Zoo の一覧を取得しています…");
    const r = await host.compute.runJob({ inputs: [], script: REFRESH_PY, timeoutSec: 600 }, { onProgress });
    if (!r.ok) { setStatus(r.cancelled ? "取り消しました" : `失敗: ${explain(r.error)}`); busy(false); return; }
    const raw = r.status === "ok" ? await r.readFile("zoo.json") : null;
    if (!raw) { setStatus(`失敗: ${r.errorName ?? "一覧が返りませんでした"}${r.errorValue ? ": " + r.errorValue : ""}`); busy(false); return; }
    const got = JSON.parse(new TextDecoder().decode(raw)).entries;
    zoo = { entries: got.map((x) => zooEntry(x.name, x.versions, x.metadata, x.inference)), fetched: new Date().toISOString().slice(0, 10) };
    state.zoo = { count: zoo.entries.length, fetched: zoo.fetched };
    fillPicker(); syncPicker();
    setStatus(`一覧を更新しました（${zoo.entries.length} 本）`);
    busy(false);
  });

  /** 事前チェックを通ったか（この窓のあいだだけ覚える。通ったあとは同意の窓を増やさない） */
  let envOk = false;

  /** 足りないものの案内。入れるのは利用者（環境は書き換えない）。recheck: 事前チェックのやり直しボタンを付けるか */
  const showEnv = (env, recheck) => {
    const names = Object.keys(env.installed);
    const rows = names.map((d) => el("div", { style: "display: flex; gap: 12px; font-size: 12px" },
      el("span", { style: "width: 130px; font-weight: 600" }, d),
      el("span", {}, env.installed[d] == null ? "✗ 入っていません" : "✓ " + env.installed[d])));
    const cmd = installCommand(env.python, names.filter((d) => env.installed[d] == null));
    const kids = [
      el("div", { style: "font-weight: 600" }, "実行の前に、この計算機の Python に足りないものがあります"),
      el("div", { testid: "monai-env-python", style: "font-size: 12px; word-break: break-all" }, `使われる Python: ${env.python}${env.pyVersion ? `（${env.pyVersion}）` : ""}`),
      ...rows,
    ];
    if (env.problem && /^broken-package/.test(env.problem)) kids.push(el("div", { style: "font-size: 12px" }, env.problem.replace(/^broken-package: /, "")));
    if (cmd) {
      const area = el("textarea", { value: cmd, readOnly: true, rows: 4, testid: "monai-env-command", style: "width: 100%; box-sizing: border-box; font: 12px ui-monospace, monospace" });
      const copy = el("button", { textContent: "コマンドをコピー", testid: "monai-env-copy", style: "font-size: 11px" });
      copy.addEventListener("click", () => { void navigator.clipboard?.writeText(cmd); });
      kids.push(
        el("div", { style: "font-size: 12px" }, "ターミナル（Windows は PowerShell かコマンドプロンプト）で、次を実行してください。このプラグインは環境を書き換えません。"),
        area, copy,
        el("div", { style: "font-size: 11px; line-height: 1.5" },
          "GPU（CUDA）で動かしたいときは、torch だけ pytorch.org の案内の版を入れてください。" +
          "パスを引用符で囲んだ場合、PowerShell では先頭に & を付けてください。"));
    }
    if (recheck) {
      const again = el("button", { textContent: "再確認", testid: "monai-env-recheck", style: "align-self: flex-start; padding: 2px 14px" });
      again.addEventListener("click", async () => {
        again.disabled = true;
        busy(true);
        state.usedCompute = true;
        const ok = await checkEnv();
        busy(false);
        if (ok) setStatus("環境は整いました。「実行」を押してください");
        again.disabled = false;
      });
      kids.push(again, el("div", { style: "font-size: 11px" }, "入れたら［再確認］を押してください（本体の再起動は要りません）。"));
    } else {
      kids.push(el("div", { style: "font-size: 11px" }, "入れたら、もう一度「実行」を押してください（取得した Bundle は再利用します）。"));
    }
    envBox.replaceChildren(...kids);
    envBox.style.display = "flex";
  };

  /** 画像を送らない小さなジョブで、計算機の Python を確かめる。整っていれば true（Colab は常に true） */
  const checkEnv = async () => {
    setStatus("計算機の環境を確認しています…");
    const r = await host.compute.runJob({ inputs: [], script: buildProbeScript(), timeoutSec: 300 }, { onProgress });
    if (!r.ok) {
      state.error = r.error;
      setStatus(r.cancelled ? "取り消しました" : `失敗: ${explain(r.error)}`);
      return false;
    }
    if (r.status !== "ok") {
      state.error = `${r.errorName}: ${r.errorValue}`;
      setStatus(`失敗: ${r.errorName}: ${r.errorValue}`);
      return false;
    }
    const raw = await r.readFile("env.json");
    if (!raw) {
      state.error = "no-env";
      setStatus("失敗: 環境の確認結果が返りませんでした");
      return false;
    }
    const env = JSON.parse(new TextDecoder().decode(raw));
    state.env = env;
    if (env.problem) {
      envOk = false;
      showEnv(env, true);
      setStatus("足りないものがあります。下の手順で入れて、［再確認］を押してください");
      return false;
    }
    envOk = true;
    envBox.style.display = "none";
    envBox.replaceChildren();
    return true;
  };

  runBtn.addEventListener("click", async () => {
    const name = picker.value === OTHER ? nameInput.value.trim() : picker.value;
    if (!validBundleName(name)) { setStatus("名前に使えない文字があります"); return; }
    const values = {};
    for (const f of fields) values[f.name] = settingReaders[f.name]();
    const set = settingOverrides(fields, values);
    if (!set.ok) { setStatus(set.error); return; }
    const chosen = chosenTiles();
    if (chosen.problem) { setStatus(chosen.problem); return; }
    const pr = readPrompt();
    if (pr.problem) { setStatus(pr.problem); return; }
    ref = chosen.tiles[0];
    state.overrides = set.overrides;
    state.bundle = null; state.verdict = null; state.labels = null; state.summary = undefined; state.error = undefined;
    info.replaceChildren(); labelBox.replaceChildren(); result.replaceChildren(); preview.style.display = "none";
    busy(true);
    state.usedCompute = true;
    if (!envOk && !(await checkEnv())) { busy(false); return; }
    setStatus("送っています…");
    const r = await host.compute.runJob({
      inputs: chosen.tiles.map((t) => ({ studyUid: t.studyUid, seriesUid: t.seriesUid, format: "npz" })),
      script: buildScript({ name, version: picker.value === OTHER || versionSel.value === entryOf(name)?.versions[0] ? null : versionSel.value }, set.overrides, chosen.tiles.length, pr.prompt),
      timeoutSec: 3600,
    }, { onProgress });
    if (!r.ok) {
      state.error = r.error;
      setStatus(r.cancelled ? "取り消しました" : `失敗: ${explain(r.error)}`);
      busy(false);
      return;
    }
    // モデルの説明は、合わなかったとき（推論しない）も返る
    const raw = await r.readFile("bundle.json");
    const b = raw ? JSON.parse(new TextDecoder().decode(raw)) : null;
    if (b) {
      state.bundle = b;
      state.verdict = applyLabelNames(judge(b.metadata, { modality: ref.modality, channels: chosen.tiles.length, guidanceChannels: PROMPTS[b.name?.split("/").pop()]?.guidanceChannels ?? 0 }), b.name);
      showInfo(b, state.verdict);
    }
    if (r.status !== "ok") {
      state.error = `${r.errorName}: ${r.errorValue}`;
      state.traceback = r.traceback;
      state.stderr = r.stderr;
      const mp = missingPackages(r.errorValue);
      if (mp) {
        showEnv({ python: mp.python, pyVersion: "", installed: Object.fromEntries(mp.names.map((n) => [n, null])), problem: null }, false);
        setStatus("足りないものがあります。下の手順で入れて、もう一度「実行」を押してください");
        busy(false);
        return;
      }
      const notApplicable = /^not-applicable/.test(r.errorValue ?? "");
      setStatus(notApplicable ? "このシリーズには使えないモデルです（推論はしていません）" : `失敗: ${r.errorName}: ${r.errorValue}${gpuMemoryHint(r.errorValue)}`);
      busy(false);
      return;
    }
    const [lj, ln] = await Promise.all([r.readFile("labels.json"), r.readFile("labels.npy")]);
    if (!lj || !ln) { setStatus("失敗: 結果が返りませんでした"); busy(false); return; }
    const summary = JSON.parse(new TextDecoder().decode(lj));
    const npy = parseNpy(ln);
    setStatus("ボリュームを読み込んでいます…");
    const vol = await host.loadVolume({ studyUid: ref.studyUid, seriesUid: ref.seriesUid });
    if (!vol) { setStatus("失敗: ボリュームを読めませんでした"); busy(false); return; }
    const mapped = mapSlices(summary.geometry, /** @type {any} */ (npy.shape), vol);
    if (!mapped.ok) { state.error = mapped.error; setStatus(`失敗: ${mapped.error}`); busy(false); return; }
    state.summary = summary;
    state.labels = { data: reorderLabels(/** @type {any} */ (npy.data), mapped.kMap, vol.dims[0] * vol.dims[1]), vol };
    showResult(summary);
    // H65: 結果をそのまま ROI マネージャへ（表示だけ。保存は「SEG で保存」）
    if (host.showLabelVolume) {
      const names = new Map((state.verdict?.labels ?? []).map((l) => [l.value, l.name]));
      const values = state.present.map((x) => x.value);
      state.shown = await host.showLabelVolume(ref.tileId, {
        grid: { dims: vol.dims, ipp: vol.ipp, sliceStep: vol.sliceStep },
        data: state.labels.data,
        table: labelTable(values, names, ""),
        label: `MONAI ${state.bundle?.name ?? ""}`.trim(),
      });
      result.textContent = state.shown.ok
        ? `ROI マネージャに読み込みました（${state.shown.segmentCount} ラベル）。保存するときは下の「SEG で保存」を押してください。`
        : `ROI マネージャに読み込めませんでした: ${state.shown.error}`;
    }
    setStatus(`できました（${summary.stages?.done ?? "?"} 秒${summary.gpu ? "・" + summary.gpu.name + "・最大 " + summary.gpu.peakMiB + " MiB" : ""}）${summary.memoryMode ? memoryModeNote : ""}`);
    busy(false);
  });

  /** @param {any} summary */
  function showResult(summary) {
    const { data, vol } = state.labels;
    const [nx, ny, nz] = vol.dims;
    const nxy = nx * ny;
    const names = new Map((state.verdict?.labels ?? []).map((l) => [l.value, l.name]));
    const present = Object.entries(summary.labels).map(([v, c]) => ({ value: Number(v), count: c })).filter((x) => x.value > 0);
    // 下見: ラベルがいちばん多いスライス
    let bestK = 0, best = -1;
    for (let k = 0; k < nz; k++) {
      let c = 0;
      for (let p = k * nxy; p < (k + 1) * nxy; p++) if (data[p] > 0) c++;
      if (c > best) { best = c; bestK = k; }
    }
    const kv = bestK; // data は本体の並びに写してある
    preview.width = nx; preview.height = ny;
    const ctx = /** @type {CanvasRenderingContext2D} */ (preview.getContext("2d"));
    const im = ctx.createImageData(nx, ny);
    // 濃淡の窓: CT は腹部の窓（HU 40±200）、それ以外（MR など）はそのスライスの 2〜98 パーセンタイル
    let lo = 40 - 200, hi = 40 + 200;
    if (String(vol.modality).toUpperCase() !== "CT") {
      const sl = Array.from(vol.data.subarray(kv * nxy, (kv + 1) * nxy)).sort((a, b) => a - b);
      lo = sl[Math.floor(sl.length * 0.02)];
      hi = sl[Math.floor(sl.length * 0.98)];
      if (!(hi > lo)) hi = lo + 1;
    }
    for (let p = 0; p < nxy; p++) {
      const g = Math.max(0, Math.min(255, ((vol.data[kv * nxy + p] - lo) / (hi - lo)) * 255));
      const v = data[bestK * nxy + p];
      const c = v > 0 ? colorFor(v) : null;
      im.data[p * 4] = c ? (g + c[0]) / 2 : g;
      im.data[p * 4 + 1] = c ? (g + c[1]) / 2 : g;
      im.data[p * 4 + 2] = c ? (g + c[2]) / 2 : g;
      im.data[p * 4 + 3] = 255;
    }
    ctx.putImageData(im, 0, 0);
    preview.style.display = "block";
    preview.style.width = Math.min(nx, 512) + "px";
    labelBox.replaceChildren(...present.map((x) => {
      const cb = el("input", { type: "checkbox", checked: true, value: String(x.value) });
      const [r, g, b] = colorFor(x.value);
      return el("label", {},
        cb, el("span", { textContent: "■", style: `color: rgb(${r},${g},${b})` }),
        ` ${names.get(x.value) ?? "label " + x.value}（${x.count}）`);
    }));
    if (summary.notInferredVoxels > 0) {
      labelBox.prepend(el("div", { testid: "monai-not-inferred", style: "font-size: 11px; color: #8a4b00" },
        `点の窓の外（${summary.notInferredVoxels} ボクセル）は推論していません。背景ではなく「未推論」です。範囲を広げたいときは点を足してください。`));
    }
    state.present = present;
  }

  saveBtn.addEventListener("click", async () => {
    if (!state.labels) return;
    const values = [...labelBox.querySelectorAll("input:checked")].map((c) => Number(/** @type {HTMLInputElement} */ (c).value));
    if (values.length === 0) { setStatus("保存するラベルを選んでください"); return; }
    const { data, vol } = state.labels;
    busy(true);
    const names = new Map((state.verdict?.labels ?? []).map((l) => [l.value, l.name]));
    // H64: ラベルの volume 1 本と表を渡す（選ばなかったラベルは表に入れない＝背景になる）
    const res = await host.saveSegmentation({
      reference: { studyUid: ref.studyUid, seriesUid: ref.seriesUid },
      grid: { dims: vol.dims, spacing: vol.spacing, ipp: vol.ipp, iop: vol.iop, sliceStep: vol.sliceStep },
      seriesDescription: `MONAI ${state.bundle.name}`,
      labels: { data, table: labelTable(values, names, `${state.bundle.name} ${state.summary.version ?? ""}`.trim()) },
    });
    state.saved = res;
    result.textContent = res.ok ? `SEG を保存しました（${values.length} ラベル・${res.seriesInstanceUid}）。`
      : res.cancelled ? "保存を取り消しました" : `保存に失敗しました: ${res.error}`;
    busy(false);
  });
}
