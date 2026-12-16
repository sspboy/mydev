// 素材图片=创建白底图任务方法：
// 任务表单配置、本地上传方法、素材库上传方法、单个白底图处理对象、多个白底图任务处理；
import { ref,reactive,toRaw } from 'vue'
import axios from "axios";
import * as TOOL from '@/assets/JS_Model/tool';
import * as utils from '@/assets/JS_Model/public_model';

// 白底图列表对象引用
import {WHITEDATA} from '@/assets/douyinshop/whiteImage/SelectListFunction'
// 引用日志方法
import { LOG_FUN } from '@/assets/douyinshop/whiteImage/Op_log'

const tool = new TOOL.TOOL()// 工具方法
const API = new utils.A_Patch()// 请求接口地址合集
const LOG = new LOG_FUN()




// 默认创建数据
export const FromData = reactive({

    // ============================选择白底图存储的素材文件夹
    folderId:['0'],// 素材库文件夹id
    file_name:'',// 素材库地址路径

    // =============================选择本地图片;
    localfileList:[],

    oneloading:false, // 列表单个====处理===白底图====按钮状态

    upload_data:{}      // 图片上传对象

})



export class WHITE_TASK {

    OSSUPLOAD = FromData // 默认表单值

    // 表单
    from = {

        // 异步加载联级选择器子文件夹
        loadNetImageFolder:(selectedOptions) => {

            const targetOption = selectedOptions[selectedOptions.length - 1];

            targetOption.loading = true;
            
            const folderId = targetOption.value;
            
            tool.Http_.post(API.AppSrtoreAPI.material.getfolder, {

                "folder_id": folderId,
                "page_num": 1,
                "page_size": 100

            }).then((res) => {
            
            const child_folder_list = res.data.data.folder_info.child_folder;
            
            if (child_folder_list.length > 0) {

                targetOption.children = child_folder_list.map(obj => ({
                    value: String(obj.folder_id),
                    label: obj.folder_name,
                    isLeaf: false,
                }));

                Promise.all(targetOption.children).then(() => {
                    targetOption.loading = false;
                    this.netImageFolderOptions.value = [...this.netImageFolderOptions.value];
                });

            } else {
                    targetOption.isLeaf = true;
                    targetOption.loading = false;
                    this.netImageFolderOptions.value = [...this.netImageFolderOptions.value];
            }
            });
        },

        // 文件夹-选择器-change事件
        changfile:()=>{

        // console.log('选择的文件夹id', OSSUPLOAD.folderId);

        if(this.OSSUPLOAD.folderId === undefined){ // 文件夹为空
            this.OSSUPLOAD.uploaddragger_stats = true; // 禁用上传拖拽
        }else if(this.OSSUPLOAD.folderId.length > 0){// 文件夹不为空
            this.OSSUPLOAD.uploaddragger_stats = false; // 启用上传拖拽
        }
        },

        // 获取选择labels
        getlable:(lable)=>{
            this.OSSUPLOAD.file_name = lable.labels.join('/')
            return lable.labels.join('/')
        },

        // 将 treeData 转换为 Cascader 选项
        convertTreeToCascader:(nodes) => {
            if (!nodes || nodes.length === 0) return [];
            return nodes.map(node => ({
                value: String(node.key),
                label: node.title,
                isLeaf: node.isLeaf,
                children: node.children ? convertTreeToCascader(node.children) : undefined
            }));
        },

        // 图片组件获取地址后添加到页面容器：：：回调方法
        Add_Callback:(select_data)=>{

            var tips = false; // 提示选择图片素材

            // 验证格式
            select_data.forEach(element => {

                console.log(element)

                // 格式
                var type = element.photo_info;

                if(type){

                    var sucai_obj = {
                    m_id:element.material_id,
                    name: element.materil_name,// 图片名称
                    url: element.byte_url,
                    task_id:undefined,// 任务id
                    status:undefined,// 白底图任务状态undefined=等待 0=处理中1=处理成功2=处理失败
                    audit_status:undefined,// 素材上传后的-审核状态
                    detection:undefined, // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
                    w_id:undefined,
                    w_url:undefined, // 白底图地址
                    folder_id:undefined,
                    file_path:undefined,
                    error_msg:undefined
                    }

                    WHITEDATA.list.unshift(sucai_obj)// 图片格式添加 到页面处理列表

                }else{
                    tips = true
                }

                // 提示选择图片素材
                if(tips){
                    tool.Fun_.message('info','仅支持图片文件处理！')
                }

            });
            
        },
        // 清空表内容
        clearlist:()=>{
            WHITEDATA.list = []
        },

        // 清除记录
        handleDelete:(index)=>{
            WHITEDATA.list.splice(index, 1); 
        },

        // 图片格式验证
        verification_image_type:(file_obj)=>{
            let type_list = ['image/png','image/jpg','image/jpeg','image/webp','image/gif']
            let type = file_obj.type;// 文件格式类型
            if(type_list.includes(type)){
                console.log('格式验证通过',type)
                return true
            }else{
                file_obj.status = 'type_error';
                console.log('格式验证失败',type)
                return false
            }
        },


        // 选择本地图片
        handleChange:async(info)=>{

            // console.log('选择本地图片:', this.OSSUPLOAD.localfileList)
            const { file } = info;

            // 1. 判断是否上传成功
            if (file.status === 'done') {
                // 2. 服务器返回的数据在 file.response 里
                console.log('服务器返回：', file.response);

                // 3. 提取图片地址（字段名取决于你后端返回的结构）
                const imageUrl = file.response.url 

                            || file.response.data?.url 
                            || file.response.path;

                console.log('图片地址：', imageUrl);

                // 4. 存到你自己的变量里
                // white_task.OSSUPLOAD.imageUrls.push(imageUrl);

            }

            if (file.status === 'error') {
                tool.Fun_.message('info',`${file.name} 上传失败`);
            }
        },

        // 上传前===方法拦截==[验证]，返回true继续上传，回复false中断上传
        beforeUpload:(file,fileList) => {

            // 验证数量=>不超过10张图片
            var maxcount = fileList.length;

            if(maxcount > 10){
                tool.Fun_.message('info','文件数量不能超过10个')
                return false
            }
            
            // 验证选择文件格式，仅支持图片主流格式
            let isPNG = this.from.verification_image_type(file)// 验证上传文件格式类型
            if(isPNG !== true){ // 不匹配的格式
                tool.Fun_.message('info','文件格式不支持！');
                return false
            }

            // 验证文件大小
            const isLt10M = file.size / 1024 / 1024 < 10;
            if (!isLt10M) {
                tool.Fun_.message('info','文件大小不能超过 10MB！');
                return false; // 阻止上传
            }

            // 上传到云oss，返回地址；
            this.OSSUPLOAD.upload_data.f_id = this.OSSUPLOAD.folderId.at(-1) || '';// 素材文件夹id
            this.OSSUPLOAD.upload_data.m_name = file.name;// 素材名称
            this.OSSUPLOAD.upload_data.file_path = this.OSSUPLOAD.file_name;// 文件夹路径
            this.OSSUPLOAD.upload_data.file_size = file.size;// 文件大小
            this.OSSUPLOAD.upload_data.type = file.type;// 文件类型

            // 将上传的图片地址添加到页面地址
            // console.log(this.OSSUPLOAD.upload_data)
            // 核心：返回 false 阻止组件默认的自动上传行为
            // 核心：返回 true 调用上传接口上传数据
            return true; 

        },
        

    }

    // 选择素材库文件夹初始值
    netImageFolderOptions = ref([{
        value: '0',
        label: '素材库',
        isLeaf: false,
        children: this.from.convertTreeToCascader([])
    }])
    
    // 单个处理白底图
    OneCreateTask = {

        Addone:async(element)=>{
            
            console.log('单个处理',element)

            // 第一步=================验证文件夹id
            var file_obj = this.OneCreateTask.VerifyFolderId(); // 验证必填参数文件夹id&文件路径

            if(file_obj !== false){ // 验证文件夹id&文件路径成功

                element.folder_id = file_obj.folder_id; // 文件目录id
                element.file_path = file_obj.file_path // 文件夹路径
                
            }else{ // 文件夹id未填写=》》终端任务

                tool.Fun_.message('info','请选择文件夹，素材文件不能为空！')

                return

            }
            // 第一步=================验证文件夹id





            // 第二步=================验证状态
            var url = element.url;          // 图片地址不为空、不为undefined、状态为未处理的图片，才可以提交白底图接口
            var e_status = element.status;  // 1任务状态 undefined=等待处理 0=处理中 1=处理成功 2=处理失败

            if(e_status === undefined && url !== undefined && url !== ''){     // 提交白底图接口
                
                // console.log('接口处理白底图', folder_id, file_path, element.url)
                try{

                // 1、请求ALIYUN接口=====>生成白底图====>返回url===开始
                const white_pic_res = await this.OneCreateTask.GetWhitePic(element)

                let status = white_pic_res.status; // 接口返回状态

                if(status !== 200){ // 接口请求失败

                    element.status = '2' // 任务状态 0=处理中 1=处理成功2 =处理失败

                    element.error_msg = '请求白底图接口失败！'
                    
                    LOG.ADD.post(element); // 添加到操作日志列表

                    tool.Fun_.message('info','请求白底图接口失败！')

                    return
                }
                // 请求ALIYUN接口=====>生成白底图====>返回url===结束





                // 2、上传到素材库===链接请求素材库====开始
                const upload_res = await this.OneCreateTask.UploadImage(element.name, white_pic_res.data.data.Data.ImageURL)
                let w_id = upload_res.data.data.material_id; // 白底图的->素材id
                element.w_id = w_id;

                // 上传成功后 轮询请求 需要4秒 才审核完毕；
                const result = await this.OneCreateTask.polling(element, {
                    APIurl: API.AppSrtoreAPI.material.detaile,// 请求素材审核状态的API地址
                    maxAttempts: 3, // 假设只允许轮询3次
                    postdata:{
                        "material_id": w_id
                    },
                });

                console.log('任务执行完成：', result); // 素材上传 请求了3次，间隔4秒/次 返回结果

                // 素材审核状态; 1-等待审核; 2-审核中; 3-通过; 4-拒绝;注意：只有AuditStatus=3时ByteUrl才会返回；
                let audit_status = result.data.data.material_info.audit_status;

                // 【上传失败】>> 记录到日志
                // 提示上传失败

                // 【上传成功】>> 继续下一步
                if(audit_status === 3){// 素材审核通过>>继续下一步>>改变页面任务状态
                    
                    // 验证白底图是否合格
                    this.OneCreateTask.VerifyWhitePic(element, element.w_url)

                }else if(audit_status === 4){// 素材审核驳回>>继续下一步>>改变页面任务状态

                    LOG.ADD.post(element); // 添加到操作日志列表

                    return
                
                }

                // 2、上传到素材库===链接请求素材库====结束

                } catch (error) { // 请求失败
                element.status = '2' // 任务状态 0=处理中 1=处理成功2 =处理失败
                console.error('请求消息组件失败:', error);
                } finally { // 请求完成后，无论成功或失败，都将按钮loading状态重置为false
                this.OSSUPLOAD.oneloading = false // 按钮loading状态
                }


            }else{

                tool.Fun_.message('info','已处理过的图片，无法重复提交图片！')

                return

            }

        },

        // 验证必填参数文件夹id&文件路径
        VerifyFolderId:()=>{
            // =============================== 验证选择素材文件是否为空
            if(this.OSSUPLOAD.folderId === undefined){ // 素材文件为空
                return false
            }else{// 素材文件 不为空
                return {
                    folder_id: this.OSSUPLOAD.folderId.at(-1),
                    file_path: this.OSSUPLOAD.file_name
                }
            }
            // ================================= 获取为处理的图片列表
        },

        // 请求白底图地址
        GetWhitePic:async(element)=>{

            element.status = '0' // 任务状态 0=处理中 1=处理成功2 =处理失败

            const res = await  axios.post(API.AppSrtoreAPI.oss.CreateWhiteImage,{
                "url":element.url
            })

            console.log('请求白底图接口返回结果',res)

            return res

        },

        // 验证白底图是否合规
        VerifyWhitePic:async(element, w_url)=>{


            element.detection = '0' // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回

            // 诊断通过=》true
            const res = await axios.post(API.AppSrtoreAPI.dou_product.imgwhiteCheck,{
                
                "image_url":w_url

            })


            // type 0 代表合规，1 为边界问题，2 为无主体，3 含水印 / Logo，4 画面不居中，5 存在色块遮挡，6 背景非白底。
            let type_info = {
                '0': '合规',
                '1': '边界问题',
                '2': '无主体',
                '3': '含水印 / Logo',
                '4': '画面不居中',
                '5': '存在色块遮挡',
                '6': '背景非白底'
            }

            var code = res.data.code; // 诊断结果code 10000=成功 1=失败

            console.log('返回请求码', res)

            if(code !== 10000){
                
                element.detection = '2' // 白底图审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回//

                LOG.ADD.post(element); // 添加到操作日志列表

                tool.Fun_.message('info','白底图合规验证失败！')

                return

            }else if(code === 10000){

                var msg = '';

                var pred = res.data.data.pred; // 诊断结果
                
                var type_list = res.data.data.type; // 诊断类型 0=合规，1=边界问题，2=无主体，3=含水印 / Logo，4=画面不居中，5=存在色块遮挡，6=背景非白底。
                
                // 诊断通过= pred == 1 且 type == 0
                if(pred === '1' && type_list[0] === '0'){

                    element.detection = '1' // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
                
                    LOG.ADD.post(element); // 添加到操作日志列表

                }else{

                    element.detection = '2' // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回

                    type_list.forEach(number_ => {
                        msg = msg + type_info[number_] + '|'
                    });

                    element.error_msg = msg // 诊断结果

                    LOG.ADD.post(element); // 添加到操作日志列表

                    console.log('白底图合规验证结果', element)

                }
            }
            
        },

        // 上传图片到素材库
        UploadImage:async(material_name,url)=>{
        const res = await axios.post(API.AppSrtoreAPI.material.uploadmaterial,{
            "folder_id": this.OSSUPLOAD.folderId.at(-1),
            // "file_path": OSSUPLOAD.file_name,
            "url":url,
            "material_name":material_name
        })

        return res
        },
            
        // 轮询请求素材地址方法
        polling:async function poll(element, options = {}) {

            const {
                interval = 4000,      // 间隔 ms
                maxAttempts = 20,     // 最大轮询次数
                timeout = 60000,      // 总超时 ms
                onProgress,           // 进度回调
                APIurl = undefined,   // post-API-地址
                postdata = undefined  // post-data发送数据
                // 状态字段
            } = options;
            
            const startTime = Date.now();
            
            for (let i = 0; i < maxAttempts; i++) {

                // 检查总超时
                if (Date.now() - startTime > timeout) {
                    throw new Error('轮询超时');
                }
                            
                const data = await axios.post(APIurl, postdata)

                // const data = await res.json();
                
                onProgress?.(data, i + 1);

                // 检查状态字段 审核完毕 输出 状态
                let audit_status = data.data.data.material_info.audit_status; // 素材审核状态; 1-等待审核; 2-审核中; 3-通过; 4-拒绝;注意：只有AuditStatus=3时ByteUrl才会返回；


                if (audit_status === 3 ) { // 审核通过或驳回

                    element.audit_status = '3'; // 变更上传素材状态为：审核中
                    element.status = '1'; // 变更上传素材状态为：处理成功
                    element.w_url = data.data.data.material_info.byte_url; // 回填白底图url到数据对象element
                    return data;

                }else if(audit_status=== 4){ // 审核拒绝

                    element.audit_status = '4'; // 变更上传素材状态为：审核拒绝
                    element.status = '1'; // 变更上传素材状态为：处理成功
                    element.error_msg = '素材审核拒绝原因'; // 审核拒绝原因
                    return data;

                }
                else if(audit_status=== 1){ // 等待审核

                    element.audit_status = '1'; // 变更上传素材状态为：等待审核
                
                }else if(audit_status=== 2){ // 审核中
                
                    element.audit_status = '2';// 变更上传素材状态为：审核中

                }else{

                    console.log('轮询中，等待审核结果', audit_status)

                }
                
                // 等待后下一次
                await new Promise(r => setTimeout(r, interval));
            }
            
            throw new Error('超过最大轮询次数');
        },
        
    }

    // 批量处理 添加白底图任务
    BatchTask = {


        // 批量处理白底图===Celery===后台任务==高级版功能
        BatchAdd:()=>{

            console.log(OSSUPLOAD.folderId)

            // =============================== 验证选择素材文件是否为空
            if(OSSUPLOAD.folderId === undefined){ // 素材文件为空
            tool.Fun_.message('info','请选择文件夹，素材文件不能为空！')
            return
            }else{// 素材文件 不为空
            var folder_id  = OSSUPLOAD.folderId.at(-1);    // 文件目录id
            var file_path = OSSUPLOAD.file_name;           // 文件夹路径
            // console.log('文件夹id',folder_id, file_path) // 验证选择素材文件是否为空
            }

            // ================================= 获取为处理的图片列表
            var w_img_list = []

            data.value.forEach(element=>{// 读取列表

            console.log(element.status)

            // 筛选出未处理的图片
            
            // 处理好的图片存储到素材文件夹

            })

            if(w_img_list.length === 0){
            tool.Fun_.message('info','暂无需要处理的图片！')
            return
            }

            console.log('处理开始ing')
        },


    }



}