
<script setup lang="ts">
const steps = [
  {
    title: 'Добавьте информацию о детали',
    description: 'Укажите название, описание и данные предложения.'
  },
  {
    title: 'Интеллектуальная обработка',
    description: 'Система проверит, существует ли такая деталь в каталоге.'
  },
  {
    title: 'Публикация предложения',
    description: 'Предложение появится в существующей или новой карточке детали.'
  }
]
</script>

<template>
  <main class="mobile-page">
    <h1 class="page-heading">Поставщикам</h1>

    <section class="supplier-banner">
      <h2>Разместите свои товары</h2>

      <p>
        Добавляйте технические детали и находите
        новых покупателей.
      </p>

    <RouterLink
        to="/suppliers/add"
        class="green-button full-width add-product-link"
    >
      + Добавить товар
    </RouterLink>
    </section>
    
    <h2 class="section-title">Как это работает?</h2>

    <div
      v-for="(step, index) in steps"
      :key="step.title"
      class="panel step"
    >
      <div class="step-number">{{ index + 1 }}</div>

      <div>
        <h3>{{ step.title }}</h3>
        <p>{{ step.description }}</p>
      </div>
    </div>
  </main>
</template>

<style scoped>
.supplier-banner {
  background: var(--light-green);
  padding: 24px;
  border-radius: 16px;
}

.supplier-banner h2 {
  font-size: 23px;
  font-weight: 700;
}

.supplier-banner p {
  color: var(--secondary);
  font-size: 14px;
}

.supplier-banner small {
  display: block;
  margin-top: 10px;
  color: var(--secondary);
  font-size: 12px;
}

.supplier-banner button:disabled {
  opacity: 0.7;
  cursor: default;
}

.section-title {
  font-size: 19px;
  font-weight: 700;
  margin: 24px 0 16px;
}

.step {
  display: flex;
  gap: 14px;
  margin-bottom: 12px;
}

.step-number {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  background: var(--light-green);
  color: var(--primary-dark);
  border-radius: 50%;
  font-weight: 700;
}

.step h3 {
  font-size: 15px;
  font-weight: 700;
}

.step p {
  color: var(--secondary);
  font-size: 13px;
  margin: 0;
}

.add-product-link {
  display: block;
  text-align: center;
  text-decoration: none;
}
</style>
