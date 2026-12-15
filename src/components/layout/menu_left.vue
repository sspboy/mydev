<template>
<a-layout-sider 
  v-model:collapsed="store.state.menu.coll" 
  :trigger="null" 
  width="140" 
  collapsible>

  <div class="logo-panel">
    <div>
      <img
        ref="imageRef"
        :src="xiguaUrl"
        alt="抖小二"
        draggable="false"
      />
      <!-- 阴影放在图片后面，使用 z-0 或默认层级即可 -->
      <div class="h-1.5 w-1/2 mx-auto rounded-full bg-linear-to-r from-transparent via-gray-300 to-transparent"></div>
    </div>


  </div>

  <a-menu 
    class="font_size_12"
    style="padding: 10px 0 0 0;"
    v-model:selectedKeys="state.key"
    :openKeys="state.openKeys"
    mode="inline"
    theme="light"
    :items="items?.value"
    @click="handleClick"
    @openChange="onOpenChange"
  >
  </a-menu>
  </a-layout-sider>
</template>


<script>

// 请求结果获取菜单信息
import {defineComponent, reactive, computed, onBeforeMount,ref, watch} from 'vue';
import { useRouter } from "vue-router"; // 导入路由
import { useStore } from 'vuex'
import {Menu} from '/src/assets/JS_Model/Menu.js';
import { useMotion } from '@vueuse/motion';
import xiguaUrl from '@/assets/xigua.png';
import {
  MenuFoldOutlined, 
  MenuUnfoldOutlined,
} from '@ant-design/icons-vue';


export default defineComponent({
  name:"menu_left",
  components: {
    MenuFoldOutlined,
    MenuUnfoldOutlined
  },
  props:{
    menudata:{
      type:Object
    }
  },
  setup(props) {

    const store = useStore();// 共享数据
    const router = useRouter(); // 初始化路由方法
    const menu = new Menu()
    const bottom = ref(10);


    const currentScale = ref(1)
    const imageRef = ref(null)
    const MIN_SCALE = 0.5 // logo最小值
    const MAX_SCALE = 2 // logo最大值

    // 1. 初始化动画控制器，设定初始状态为 scale: 0.8
    const { apply: applyImageMotion } = useMotion(imageRef, {
      initial: { scale: 0.8 } // 初始值
    })

    // 2、LOGO动画方法
    const applyScale = nextScale => {
      const clampedScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, nextScale))
      currentScale.value = Number(clampedScale.toFixed(2))
      applyImageMotion({
        scale: currentScale.value,
        transition: {
          type: 'spring',
          stiffness: 300,
          damping: 30
        }
      })
    }

    // 3、监听 左侧容器收起 还是 关闭状态
    // 放大或者缩小图标
    watch(

      () => store.state.menu.coll,

      (collapsed) => {
        if(collapsed){  // 关闭菜单
          applyScale(currentScale.value - 0.4) // 缩小LOG
        }else{          // 开启菜单
          applyScale(0.8) // 还远LOGO大小
        }
      }
    )


    // 菜单状态设置
    const state = reactive({
      key:[],
      rootSubmenuKeys: [],  // 一级菜单
      openKeys:[],       // 选中的一级菜单
      selectedKeys: [],
    });



    // 如果为true 收起状态
    if(store.state.menu.coll){
      state.key=[props.menudata.key]
      state.openKeys = []
    }else {    // 如果为false 展开状态
      state.key=[props.menudata.key]
      state.openKeys = [props.menudata.openKeys]
    }

    const items = ref([])

    // 组件挂在之前---请求数据
    onBeforeMount(()=>{
      
        items.value = computed(()=>{

          var menu_data = menu.LoadMenu.fristlive(store.state.member.message.menu)  //加载菜单信息

          for(let i of menu_data){

            state.rootSubmenuKeys.push(i.key)

          }
          return menu_data

        })

    })



    // 菜单点击事件===>路由
    const handleClick = e => {
      
      let se_obj = e.keyPath
      let name = e.item.id

      // console.log(se_obj)
      // 首页功能字符 introduction
      // 自定义一级目录点击路径
      var field = e.item.field;

      if (name === 'productupload') {
        window.open(`${window.location.origin}/productupload`, '_blank')
        return
      }


      if(name != undefined){
        router.push('/' +  name);
        state.openKeys = [se_obj[0]]
        state.key = [se_obj[1]]
      }

      if(field === 'introduction'){
        // 去主页
        router.push('/introduction')
      }else if(field === 'batchedit'){
        // 去批量修改
        router.push('/batchedit')
      }
      

    };

    // 菜单展开时间
    const onOpenChange = openKeys => {
      const latestOpenKey = openKeys.find(key => state.openKeys.indexOf(key) === -1);
      if (state.rootSubmenuKeys.indexOf(latestOpenKey) === -1) {
        state.openKeys = openKeys;
      } else {
        state.openKeys = latestOpenKey ? [latestOpenKey] : [];
      }
    };


    return {
      store,
      handleClick,
      onOpenChange,
      state,
      items,
      bottom,
      currentScale,
      imageRef,
      xiguaUrl,
    };



  },
});
</script>
<style scoped>
/* 隐藏 Menu 的展开箭头 */
:deep(.ant-menu-submenu-arrow) {
  display: none !important;
}

.logo-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin: 14px 0 0 0;
  width: 100%;
}

.logo-panel-collapsed {
  padding-bottom: 16px;
}

.image-box {
  flex: none;
  width: 64px;
  height: 64px;
  overflow: hidden;
  border-radius: 8px;
}

.image-box img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform-origin: center;
}
</style>
