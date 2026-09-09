// 发布商品 ======  商品属性方法
import { reactive,ref,toRaw } from "vue";
import { 
  PageproductRuleOcject,CATE,Pic_Fun
} from '@/assets/douyinshop/productmanagement/Add';
import * as TOOL from '@/assets/JS_Model/tool';
import * as utils from '@/assets/JS_Model/public_model';
import axios from 'axios';
import { checkboxGroupProps } from "ant-design-vue/es/checkbox";
const tool = new TOOL.TOOL()            // 工具方法
const API = new utils.A_Patch()         // 请求接口地址合集


export const format = ref([])    // 商品属性结构数据：：渲染表单格式
export const form_ref = ref()    // 表单数据绑定验证对象:
export const format_formRef = reactive({}) // 数据绑定对象
export const diy_name =ref()// 自定义【面料材质】的名称

// 属性方法调用
export const FORMAT = reactive({


    // 请求属性:加载到列表
    loadFormat:async()=>{

        var cate_id = CATE.cate_value.value // 获取分类ID

        // 请求类目对应的属性值
        var res = await axios.post(API.AppSrtoreAPI.dou_product.format, {
            "category_leaf_id":cate_id
        })

        var data_list = res.data.data.data; // 属性值列表

        Object.keys(format_formRef).forEach(key => delete format_formRef[key]); // 清空

        // 加载属性结构
        data_list.forEach((obj,index)=>{
            
            // 添加品牌无品牌选项
            var property_name = obj.property_name

            if(property_name == '品牌'){

                var No_brand_obj = {
                    "value_id": 596120136,
                    "sequence": 0,
                    "name": "无品牌",
                    "value": "596120136"
                }

                obj.options.push(No_brand_obj)
            
            }
            // 无品牌添加结束

            var type = obj.type; // 属性标签

            // console.log(obj.property_id,obj.property_name, type, obj.property_pic_rule)

            if(type == 'select'){// 单选

                format_formRef[obj.property_id] = undefined;

            }else if(type == 'multi_select'){ // 多选

                format_formRef[obj.property_id] = undefined;

            }else if(type == 'text'){ // 文本

                format_formRef[obj.property_id] = undefined;
            
            }else if(type == 'multi_value_measure'){// 度量衡-多选-材质属性

                format_formRef[obj.property_id] = [{}];

            }else if(type =='measure'){// 度量衡-单选
                
                const measure_Data= {} // 绑定表单dui像

                obj.measure_templates[0].value_modules.forEach(item=>{
                    var mo_obj = {}
                    mo_obj.module_id = item.module_id;
                    mo_obj.prefix = item.prefix;
                    mo_obj.suffix = item.suffix;
                    mo_obj.value = '';
                    if(item.units.length >0){
                        mo_obj.unit_id = item.units[0].unit_id;
                        mo_obj.op = item.units;
                    }
                    measure_Data[item.module_id] = mo_obj;

                })

                format_formRef[obj.property_id] = measure_Data;

            }else if(type =='timestamp'){// - 时间戳timestamp

                format_formRef[obj.property_id] = undefined;

            }else if(type =='timerange'){// - 时间段timerange

                format_formRef[obj.property_id] = undefined;

            }

        })

        // format.value = res.data.data.data;
        format.value = tool.Fun_.sortObjByRequired(res.data.data.data)
        console.log('属性结构数据',format.value)
        // console.log(format.value)

    },

    // 添加自定义【面料材质】name -方法
    addItem:(op) => {

        var diy_name = CATE.diy_name.value; // 自定义名称
        if(diy_name == undefined){
            tool.Fun_.message('error','自定义值不能为空')
        }else{
            op.unshift({
                name: diy_name,
                value: op.length + 1 + '',
                value_id:op.length + 1,
                value_text:false // 自定义值标识
            });
        }

        CATE.diy_name.value = undefined;
    },

    // 对选度量衡添加限制-不超过
    add_limit:(data_list,maxnumber)=>{
        
        console.log('成分添加限制',data_list, maxnumber)

        if(data_list.length >= maxnumber){
            tool.Fun_.message('error','超过最大限制数量了，最多10个选项。')
        }else{
            data_list.push({value:undefined, percentage:undefined})
        }
    },

    // 删除面料材质属性
    material_del:(index,data)=>{
        data.splice(index,1)
    },

    // 变化选项时禁选
    material_change:(select_data,data)=>{
        var s_list = [] // 选中的id
        select_data.forEach(item=>{
        if(item.value !== undefined){
            s_list.push(item.value)
        }
        })
        // 设置下拉选中的值禁用
        data.forEach(item=>{
        if(s_list.includes(item.value)){
            item.disabled = true; // 禁用
        }else{
            item.disabled = false;// 启用

        }
        })

    },

    // 多选-禁用超过限制选项
    dis_ops:(item, data)=>{

        if(data !== undefined){// 提交数据不为空时

            var type = item.type; // 类别
            var multi_select_max = item.multi_select_max;
            var result_value = data; // 选中的值
            var options = item.options; // 选项
            var diy_type = item.diy_type; // 是否支撑自定义
            
            if(type == 'multi_select' || type == 'multi_value_measure'){ // 多选 'multi_select' & 'multi_value_measure'

                // 选中值--超过限制
                if(result_value.length >= multi_select_max){

                    // 非选中值添加禁用属性
                    options.forEach((obj,index)=>{

                        var value = obj.value_id;

                        // 过滤选中值
                        if(!result_value.includes(value)){
                            obj.disabled = true
                        }
                    })

                }else{// 选中值--没有超过限制

                    // 非选中值添加禁用属性
                    options.forEach((obj,index)=>{
                        obj.disabled = false
                    })

                }
            }
        }
    },

    // 获取多选属性值
    select_name:(v_id,op)=>{
        var r_name = ''
        op.forEach((obj,index)=>{
            var name = obj.name;
            if(v_id == obj.value_id){
                r_name = name
            }
        })
        return r_name

    },

    // 获取属性
    get:async()=>{

        try{

            await form_ref.value.validate().catch(err => {// 验证商品属性
                err.formName = '商品属性'
                throw err
            })


            var selected_mat = toRaw(format_formRef)// 选中的属性

            var f_res_obj = {}
            
            format.value.forEach(obj => {
                
                let property_id = obj.property_id;
                
                if(selected_mat[property_id] !== undefined){
                    
                    var result_list = FORMAT.de_format_detail(obj, selected_mat[property_id])

                    f_res_obj[property_id] = result_list
                }
            });

            console.log('获取属性结果',f_res_obj)

        }catch(err){

            tool.Fun_.message('info',err.errorFields[0].errors)


        }

    },

    // 获取面料
    get_fabric:()=>{
        format.value.forEach(obj => {
            if(obj.property_id === 785){
                console.log(obj.property_id,obj.property_name, obj,format_formRef[obj.property_id])
            }
        })
    },

    // 获取属性时候-转义属性格式：：提交上传商品
    de_format_detail:(item, data)=>{

        let property_id = item.property_id;
        let type = item.type; // 类别
        let result_value = data; // 选中的值
        let multi_select_max = item.multi_select_max;
        let options = item.options; // 选项
        let diy_type = item.diy_type; // 是否支撑自定义


        // 文本 text
        if(type == 'text'){

            var result = [{"value":0,"name":result_value,"diy_type":diy_type}]
            return result

        }else if(type == 'select'){// 单选 select

            // 单选 [{"value":data,"name":v_name,"diy_type":diy_type}]
            var v_name = ''
            options.forEach((obj,index)=>{
                if(obj.value_id == data){v_name = obj.name}
            })

            var result = [{"value":data,"name":v_name,"diy_type":diy_type}]

            return result

        }else if(type == 'multi_select'){ // 多选

            var res_lisr = []

            // 如果不是数组类型转换为数组
            if(!Array.isArray(result_value)){result_value = [result_value]}
            result_value.forEach((obj,index)=>{
                var r_name = FORMAT.select_name(obj,options)
                var r_obj = {"value":obj,"name":r_name,"diy_type":diy_type}
                res_lisr.push(r_obj)
            })

            return res_lisr

        }else if(type == 'multi_value_measure'){// 度量衡-多选-材质属性

            // item参数参考值 data：获取值；
            // console.log('面料材质多选', item, data)
            var result = FORMAT.de_m_v_m(item, data) // 转义数据格式-返回给-提交对象de_m_v_m方法
            return result

        }else if(type =='measure'){// 度量衡-单选

            let value_modules = item.measure_templates[0].value_modules;
            if(value_modules.length == 1){// 单值 
                var result = FORMAT.de_m_v_one(item, data) // 转义数据格式-返回给-提交对象de_m_v_m方法
                return result
            }else if(value_modules.length > 1){ // 多值-长宽高等
                var result = FORMAT.de_m_v_more(item, data) // 转义数据格式-返回给-提交对象de_m_v_m方法
                return result
            }

        }else if(type =='timestamp'){// - 时间戳timestamp

            console.log('时间戳',item, data)

            // 时间戳：面条(24814) — 生产日期

        }else if(type =='timerange'){// - 时间段timerange

            console.log('时间段',item, data)

            // 时间段：阿胶块(28948) — 生产日期

        }

    },

    // 度量衡 多选-上传商品json-转义
    de_m_v_m:(item, data)=>{

        // item参数参考值 data：获取值；
        // 我们将data选中得值id+百分比转义为提交新建商品得json数据格式

        var resultList = []
        let template_id = item.measure_templates[0].template_id;// 模板id
        let value_modules_list = item.measure_templates[0].value_modules; // 输入值的模板
        // console.log(value_modules_list)

        data.forEach(obj=>{

            var n_obj = {}
            let value_id = obj.value;// 选中的材质id
            let percentage = obj.percentage + '%'; // 百分比

            // 从 options 中查找对应的 name
            let selected = item.options.find(opt => opt.value_id === value_id)
            let name_text = selected?.name || '';
            let name = name_text + percentage; // 例如："name": "亚麻10%",
            // 第一层级
            n_obj.diy_type = 1;
            n_obj.value = 0;
            n_obj.name =  name;

            // 第二层级measure_info      
            n_obj.measure_info = {
                "values": [
                {
                    "module_id": value_modules_list[0].module_id,
                    "value": name_text,
                    "unit_id": 0
                },
                {
                    "module_id": value_modules_list[1].module_id,
                    "unit_name": value_modules_list[1].units[0].unit_name,
                    "unit_id": value_modules_list[1].units[0].unit_id,
                    "value": obj.percentage + ''
                }
                ],
                "template_id": template_id,
                "value_name": name
            }

            resultList.push(n_obj)
        })

        // console.log(resultList)
        return resultList

    },

    // 度量衡 单选 单值- 上传商品json-转义
    de_m_v_one:(item, data)=>{

        var resultList = []
        let value_modules = item.measure_templates[0].value_modules;
        let template_id = item.measure_templates[0].template_id;// 模板id
        let module_id = parseInt(Object.keys(data)[0]);
        let obj = data[module_id]
        // console.log('度量衡-单选-单值',obj)

        let selected = obj.op.find(opt => opt.unit_id === obj.unit_id)

        let unit_name = selected?.unit_name || '';

        // console.log('度量衡-单选-单值',unit_name)

        let name = obj.value + unit_name;  // 选中的材质id

        let n_obj = {
                    "measure_info": {
                        "template_id": template_id,
                        "values": [
                            {
                            "module_id": module_id,
                            "prefix": obj.prefix,
                            "suffix": obj.suffix,
                            "value": String(obj.value),
                            "unit_id": obj.unit_id,
                            "unit_name": unit_name
                            }
                        ]
                    },
                    "value": 0,
                    "diy_type": 1,
                    "name": name
        }

        resultList.push(n_obj)

        return resultList
    },

    // 度量衡 单选 多值-上传商品json-转义
    de_m_v_more:(item, data)=>{

        console.log('度量衡-单选-多值',item,data)

        var resultList = []
        let value_modules = item.measure_templates[0].value_modules;
        let demo = [
                {
                    "measure_info": {
                    "template_id": 126,
                    "values": [
                        {
                        "module_id": 185,
                        "prefix": "",
                        "suffix": "-",
                        "value": "300",
                        "unit_id": 38,
                        "unit_name": "cm"
                        }
                    ]
                    },
                    "value": 0,
                    "diy_type": 1,
                    "name": "300cm-"
                }
            ]
        return resultList
    },


    // 单选-支持自定义
    // 多选
    // 文本
    // 度量衡-单值
    // 度量衡-多值


    // 预测属性：===> 填充到页面
    Ceck_format:async()=>{

        var c_id = CATE.cate_value.value // id

        if(c_id == undefined || c_id == ''){
            tool.Fun_.message('error', '需要分类才能预测');
            return
        }

        var pic = Pic_Fun.get().split('|'); // 主图
        var title_name = Pic_Fun.name; // 标题

        // 请求接口
        var res = await axios.post(API.AppSrtoreAPI.dou_product.format_recommend,{
            "category_id":c_id,// 类目id-必填
            "img_urls":pic,// 商品图片-非必填
            "name":title_name// 商品标题-非必填
        })
        console.log(res)

        var checkformat_result_list = res.data.data.properties;


        checkformat_result_list.forEach(obj=>{
            var property_id = obj.property_id;
            var property_values_id = obj.property_values[0].value_id;
            Object.keys(format_formRef).forEach(key=>{
                if(key == property_id && property_values_id !== 0)(
                    format_formRef[key] = property_values_id
                )
            })
        })
    },


})

// 洗水标方法
export const Select_shuixi_Img = reactive({

    category_property_pics:undefined, // 吊牌-水洗标上传值

    checkloading:false, // 验证状态loading
    checkmsg:undefined, // 验证图片提示语

    // 吊牌-水洗标上传值
    add_obj:{
        "785": {
            "urls": []
        }
    },

    // 素材组件状态
    selectimg_open:false,

    // 选择-水洗标图片
    change_material_type:()=>{
        Select_shuixi_Img.selectimg_open = true;
    },

    // 选择-水洗标图片回调
    Add_Callback:(data)=>{

        let material_type = data[0].material_type;
        let url = data[0].byte_url;
        let c_id = CATE.cate_value.value // id

        // 选择的是图片
        if(material_type === "photo"){

            Select_shuixi_Img.Check_image(c_id, url);// 验证
        
        }else if(material_type === "video"){// 选择的视频

            tool.Fun_.message('info','属性-水洗标/吊牌-请选择图片素材！')
        }


    },

    // 验证-水洗标吊牌图片
    Check_image:async(category_id,url)=>{

        var c_data = {
            "check_types":["product_wash_tag_pic_check"],
            "category_id":category_id, // 类目id
            "category_property_pics":{
                "785": {
                    "urls": [url]
                }
            }
        }

        Select_shuixi_Img.checkloading = true; // 验证状态loading
        Select_shuixi_Img.checkmsg = undefined; // 验证图片提示语

        // 请求验证结果
        var res = await axios.post(API.AppSrtoreAPI.dou_product.publishPreCheck,c_data);


        // 返回结果
        let check_result_code = res.data.data.common_check_results[0].check_result_code;
        let check_result_msg = res.data.data.common_check_results[0].check_result_msg;
                
        console.log(check_result_code,check_result_msg)

        if(check_result_code === 0){// 验证通过
            Select_shuixi_Img.category_property_pics = data[0].byte_url
            console.log('水洗标验证通过')
            return true

        }else{// 验证不通过

            Select_shuixi_Img.checkmsg = check_result_msg; // 验证图片提示语
            tool.Fun_.message('error',check_result_msg)
            Select_shuixi_Img.checkloading = false; // 验证状态loading
        }
    
    },

    // 清除水洗标-吊牌图片
    clear_img:()=>{
        Select_shuixi_Img.category_property_pics = undefined;
    },

    // 获取水洗表图片地址
    get_img_url:()=>{

        var res_list = []

        let f_data_list = format.value; // id请求的属性列表

        f_data_list.forEach(item=>{

            let available = item.property_pic_rule.available;   // 是否支持上传属性图
            let required = item.property_pic_rule.required;     // 属性图是否必填

            if(available && required){ // 必填=true

                var result = {
                    "type":"true",
                    "msg":"支持填写吊牌/水洗标，必填！",
                    "property_id":item.property_id,//属性id
                    "property_name":item.property_name,//属性名
                    "url":Select_shuixi_Img.category_property_pics// 素材图片地址
                }

                res_list.push(result)

            }if(available===true && required===false){ // 非必填=false

                var result = {
                    "type":"false",
                    "msg":"支持填写吊牌/水洗标，但非必填",
                    "property_id":item.property_id,//属性id
                    "property_name":item.property_name,//属性名
                    "url":Select_shuixi_Img.category_property_pics// 素材图片地址
                }

                res_list.push(result)

            }else{ // 不用填=返回None

                // console.log(item, item.property_name, '不用填')

            }

        })
        
        console.log('水洗标-吊牌-必填',res_list)

        return res_list

    }

})




// 面料材质方法

// 品牌选择方法

// 获取属性结果
export const GETFORMATEDATA = reactive({
    
    // 获取水洗标&吊牌

    // 获取面料属性

    // 获取其它属性

})